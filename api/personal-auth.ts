import { createHmac, timingSafeEqual } from 'node:crypto'

const PERSONAL_COOKIE = 'pkg_personal_session'
const ADMIN_COOKIE = 'pkg_admin_session'
const SESSION_DURATION = 8 * 60 * 60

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

function readCookie(request: Request, name: string) {
  const header = request.headers.get('cookie') || ''
  const match = header
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
  return match ? match.slice(name.length + 1) : null
}

function verifyToken(token: string | null, secret: string | undefined) {
  if (!token || !secret) return false
  const [payload, signature, extra] = token.split('.')
  if (!payload || !signature || extra) return false

  try {
    const expected = createHmac('sha256', secret).update(payload).digest()
    const actual = Buffer.from(signature, 'base64url')
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
      return false
    }
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as { exp?: unknown }
    return (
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
    const secret =
      process.env.ADMIN_SESSION_SECRET || process.env.PERSONAL_PASSKEY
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

      const personalValid = verifyToken(
        readCookie(request, PERSONAL_COOKIE),
        secret,
      )
      const adminValid = verifyToken(
        readCookie(request, ADMIN_COOKIE),
        process.env.ADMIN_SESSION_SECRET,
      )

      return jsonResponse({
        authorized: personalValid || adminValid,
        passkeyConfigured: Boolean(expectedPasskey && secret),
      })
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed.' }, 405)
    }

    if (request.headers.get('origin') !== url.origin) {
      return jsonResponse({ error: 'Invalid request origin.' }, 403)
    }

    if (!expectedPasskey || !secret) {
      return jsonResponse(
        { error: 'Passkey verification is not configured on the server yet.' },
        503,
      )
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
      return jsonResponse({ error: 'Incorrect passkey. Ask Pragyey for permission.' }, 401)
    }

    const payload = Buffer.from(
      JSON.stringify({
        scope: 'personal',
        exp: Math.floor(Date.now() / 1000) + SESSION_DURATION,
      }),
    ).toString('base64url')

    const signature = createHmac('sha256', secret)
      .update(payload)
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
