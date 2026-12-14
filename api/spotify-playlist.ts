type SpotifyKind = 'playlist' | 'album' | 'track'

interface RawArtist {
  name?: string
}

interface RawTrackItem {
  uri?: string
  title?: string
  subtitle?: string
  duration?: number
  audioPreview?: {
    url?: string
  } | null
}

interface NextDataShape {
  props?: {
    pageProps?: {
      state?: {
        data?: {
          entity?: {
            type?: string
            name?: string
            title?: string
            subtitle?: string
            uri?: string
            duration?: number
            artists?: RawArtist[]
            audioPreview?: {
              url?: string
            } | null
            trackList?: RawTrackItem[]
          }
        }
      }
    }
  }
}

export interface PlaylistTrack {
  id: string
  title: string
  artist: string
  spotifyUrl: string
  previewUrl: string | null
  durationMs: number
}

function parseSpotifyTarget(rawUrl: string): { kind: SpotifyKind; id: string } | null {
  try {
    const parsed = new URL(rawUrl)
    if (parsed.hostname !== 'open.spotify.com') return null
    const cleanPath = parsed.pathname.replace(/^\/intl-[a-z-]+/, '')
    const match = /^\/(playlist|album|track)\/([a-zA-Z0-9]+)$/.exec(cleanPath)
    if (!match) return null
    return { kind: match[1] as SpotifyKind, id: match[2] }
  } catch {
    return null
  }
}

function uriToWebUrl(uri: string | undefined, fallbackKind: SpotifyKind, fallbackId: string) {
  if (uri) {
    const match = /^spotify:(track|album|playlist):([a-zA-Z0-9]+)$/.exec(uri)
    if (match) {
      return `https://open.spotify.com/${match[1]}/${match[2]}`
    }
  }
  return `https://open.spotify.com/${fallbackKind}/${fallbackId}`
}

function uriToId(uri: string | undefined, index: number) {
  if (uri) {
    const parts = uri.split(':')
    if (parts[2]) return parts[2]
  }
  return `track-${index}`
}

export default {
  async fetch(request: Request): Promise<Response> {
    if (request.method !== 'GET') {
      return Response.json({ error: 'Method not allowed.' }, { status: 405 })
    }

    const reqUrl = new URL(request.url)
    const rawTarget = reqUrl.searchParams.get('url') || ''
    const target = parseSpotifyTarget(rawTarget)

    if (!target) {
      return Response.json(
        { error: 'Invalid Spotify playlist, album, or track URL.' },
        { status: 400 },
      )
    }

    const embedUrl = `https://open.spotify.com/embed/${target.kind}/${target.id}`

    try {
      const upstream = await fetch(embedUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
      })

      if (!upstream.ok) {
        return Response.json(
          { error: 'Unable to load Spotify playlist metadata.' },
          { status: 502 },
        )
      }

      const html = await upstream.text()
      const match =
        /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/.exec(html)

      if (!match?.[1]) {
        return Response.json(
          { error: 'Spotify playlist payload unavailable.' },
          { status: 502 },
        )
      }

      const data = JSON.parse(match[1]) as NextDataShape
      const entity = data.props?.pageProps?.state?.data?.entity

      if (!entity) {
        return Response.json(
          { error: 'No Spotify entity data found.' },
          { status: 404 },
        )
      }

      let tracks: PlaylistTrack[] = []

      if (Array.isArray(entity.trackList) && entity.trackList.length > 0) {
        tracks = entity.trackList
          .filter((item) => Boolean(item.title))
          .map((item, idx) => ({
            id: uriToId(item.uri, idx),
            title: item.title!.trim(),
            artist: item.subtitle?.trim() || 'Unknown Artist',
            spotifyUrl: uriToWebUrl(item.uri, target.kind, target.id),
            previewUrl: item.audioPreview?.url || null,
            durationMs: item.duration || 30000,
          }))
      } else if (entity.name || entity.title) {
        const artistNames = (entity.artists ?? [])
          .map((a) => a.name?.trim())
          .filter(Boolean)
          .join(', ')

        tracks = [
          {
            id: uriToId(entity.uri, 0),
            title: (entity.name || entity.title || 'Track').trim(),
            artist: artistNames || entity.subtitle?.trim() || 'Spotify',
            spotifyUrl: uriToWebUrl(entity.uri, target.kind, target.id),
            previewUrl: entity.audioPreview?.url || null,
            durationMs: entity.duration || 30000,
          },
        ]
      }

      return Response.json(
        {
          title: entity.name || entity.title || 'Spotify Playlist',
          kind: target.kind,
          tracks,
        },
        {
          status: 200,
          headers: {
            'Cache-Control':
              'public, s-maxage=1800, stale-while-revalidate=3600',
          },
        },
      )
    } catch {
      return Response.json(
        { error: 'Failed to parse Spotify playlist.' },
        { status: 500 },
      )
    }
  },
}
