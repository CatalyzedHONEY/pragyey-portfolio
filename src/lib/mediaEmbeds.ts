import { safeHttpUrl } from './formatDate'

export function toSpotifyEmbedUrl(rawUrl: string | undefined | null) {
  const safe = safeHttpUrl(rawUrl)
  if (!safe) return null

  try {
    const parsed = new URL(safe)
    if (parsed.hostname !== 'open.spotify.com') return null

    const cleanPath = parsed.pathname.replace(/^\/intl-[a-z-]+/, '')
    const match = /^\/(track|album|playlist|episode|show)\/([a-zA-Z0-9]+)/.exec(
      cleanPath,
    )
    if (!match) return null

    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`
  } catch {
    return null
  }
}

export type VideoEmbedInfo =
  | { kind: 'iframe'; src: string }
  | { kind: 'video'; src: string }

export function resolveVideoEmbed(
  rawUrl: string | undefined | null,
): VideoEmbedInfo | null {
  const safe = safeHttpUrl(rawUrl)
  if (!safe) return null

  try {
    const parsed = new URL(safe)
    const host = parsed.hostname.replace(/^www\./, '')

    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = parsed.searchParams.get('v')
      if (v) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${encodeURIComponent(v)}`,
        }
      }
      const shorts = /^\/shorts\/([^/]+)/.exec(parsed.pathname)
      if (shorts?.[1]) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${encodeURIComponent(shorts[1])}`,
        }
      }
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.slice(1).split('/')[0]
      if (id) {
        return {
          kind: 'iframe',
          src: `https://www.youtube.com/embed/${encodeURIComponent(id)}`,
        }
      }
    }

    if (host === 'vimeo.com') {
      const id = /^\/(\d+)/.exec(parsed.pathname)?.[1]
      if (id) {
        return {
          kind: 'iframe',
          src: `https://player.vimeo.com/video/${id}`,
        }
      }
    }

    return { kind: 'video', src: safe }
  } catch {
    return null
  }
}
