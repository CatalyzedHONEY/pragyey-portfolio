import { createHmac, timingSafeEqual } from 'node:crypto'

const PERSONAL_COOKIE = 'pkg_personal_session'
const ADMIN_COOKIE = 'pkg_admin_session'
const SESSION_DURATION = 8 * 60 * 60
const MAX_ATTEMPTS = 10
const WINDOW_MS = 10 * 60 * 1000
const attempts = new Map<string, { count: number; resetAt: number }>()

function jsonResponse(
  body: unknown,
  status = 200,
  headers: Record<string, string> = {},
) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      ...headers,
    },
  })
}

function getClientIp(request: Request) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  )
}

function isRateLimited(ip: string) {
  const now = Date.now()
  const entry = attempts.get(ip)
  if (!entry || entry.resetAt <= now) return false
  return entry.count >= MAX_ATTEMPTS
}

function recordFailure(ip: string) {
  const now = Date.now()
  const entry = attempts.get(ip)
  if (!entry || entry.resetAt <= now) {
    attempts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
  } else {
    entry.count += 1
  }
}

function readCookie(request: Request, name: string) {
  const header = request.headers.get('cookie') || ''
  const match = header
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
  return match ? match.slice(name.length + 1) : null
}

function verifyScopedToken(
  token: string | null,
  secret: string | undefined,
  expectedScope: 'admin' | 'personal',
) {
  if (!token || !secret || secret.length < 32) return false
  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra) return false

  try {
    const prefix = expectedScope === 'admin' ? 'admin-v1:' : 'personal-v1:'
    const expected = createHmac('sha256', secret)
      .update(`${prefix}${payload}`)
      .digest()
    const actual = Buffer.from(signature, 'base64url')
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return false
    }
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { scope?: unknown; exp?: unknown }
    return (
      parsed.scope === expectedScope &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Math.floor(Date.now() / 1000)
    )
  } catch {
    return false
  }
}

export default {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const secret = process.env.ADMIN_SESSION_SECRET
    const expectedPasskey =
      process.env.PERSONAL_PASSKEY || process.env.ADMIN_PASSWORD
    const secureFlag = url.protocol === 'https:' ? '; Secure' : ''

    if (request.method === 'GET') {
      const action = url.searchParams.get('action')

      if (action === 'logout') {
        return jsonResponse(
          { authorized: false },
          200,
          {
            'Set-Cookie':
              `${PERSONAL_COOKIE}=; Path=/; HttpOnly${secureFlag}; SameSite=Strict; Max-Age=0`,
          },
        )
      }

      const personalValid = verifyScopedToken(
        readCookie(request, PERSONAL_COOKIE),
        secret,
        'personal',
      )
      const adminValid = verifyScopedToken(
        readCookie(request, ADMIN_COOKIE),
        secret,
        'admin',
      )

      return jsonResponse({
        authorized: personalValid || adminValid,
        passkeyConfigured: Boolean(
          expectedPasskey && secret && secret.length >= 32,
        ),
      })
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed.' }, 405)
    }

    if (request.headers.get('origin') !== url.origin) {
      return jsonResponse({ error: 'Invalid request origin.' }, 403)
    }

    const clientIp = getClientIp(request)
    if (isRateLimited(clientIp)) {
      return jsonResponse(
        { error: 'Too many attempts. Please wait a few minutes.' },
        429,
        { 'Retry-After': '600' },
      )
    }

    if (!expectedPasskey || !secret || secret.length < 32) {
      return jsonResponse(
        { error: 'Passkey verification is not configured on the server yet.' },
        503,
      )
    }

    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > 4096) {
      return jsonResponse({ error: 'Request too large.' }, 413)
    }

    let parsed: unknown
    try {
      parsed = await request.json()
    } catch {
      return jsonResponse({ error: 'Invalid request.' }, 400)
    }

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('passkey' in parsed) ||
      typeof parsed.passkey !== 'string'
    ) {
      return jsonResponse({ error: 'Passkey is required.' }, 401)
    }

    const submitted = createHmac('sha256', secret)
      .update(parsed.passkey)
      .digest()
    const expected = createHmac('sha256', secret)
      .update(expectedPasskey)
      .digest()

    if (!timingSafeEqual(submitted, expected)) {
      recordFailure(clientIp)
      await new Promise((resolve) => setTimeout(resolve, 250))
      return jsonResponse(
        { error: 'Incorrect passkey. Ask Pragyey for permission.' },
        401,
      )
    }

    attempts.delete(clientIp)

    const payload = Buffer.from(
      JSON.stringify({
        scope: 'personal',
        exp: Math.floor(Date.now() / 1000) + SESSION_DURATION,
      }),
    ).toString('base64url')

    const signature = createHmac('sha256', secret)
      .update(`personal-v1:${payload}`)
      .digest('base64url')

    const token = `${payload}.${signature}`

    return jsonResponse(
      { authorized: true },
      200,
      {
        'Set-Cookie':
          `${PERSONAL_COOKIE}=${token}; Path=/; HttpOnly${secureFlag}; SameSite=Strict; Max-Age=${SESSION_DURATION}`,
      },
    )
  },
}
