import { useEffect, useState } from 'react'
import { formatSanityDate, safeHttpUrl } from '../lib/formatDate'
import {
  getPersonalParadigmBundle,
  type SanityBlogBlock,
  type SanityBlogPost,
  type SanityGymEntry,
  type SanityMediaMoment,
  type SanityMovieEntry,
  type SanityPersonalInterest,
  type SanityPersonalSettings,
  type SanitySpotifyItem,
} from '../lib/queries'
import { safeImageUrl } from '../lib/sanity'

export interface PersonalSettingsData {
  codename: string
  headline: string
  manifesto: string
  currentMood: string
  gateTitle: string
  gateMessage: string
  requirePasskey: boolean
  permissionContactNote: string
  spotifyProfileUrl: string
}

export interface SpotifyTrackData {
  id: string
  title: string
  artist: string
  kind: string
  spotifyUrl: string
  coverImage: string
  mood: string
  note: string
}

export interface MovieData {
  id: string
  title: string
  director: string
  year?: number
  poster: string
  rating?: number
  status: string
  watchedDate?: string
  takeaway: string
}

export interface MediaMomentData {
  id: string
  title: string
  mediaType: 'photo' | 'video'
  image: string
  videoUrl: string
  capturedAt?: string
  location: string
  caption: string
}

export interface GymEntryData {
  id: string
  title: string
  date?: string
  split: string
  metrics: string
  story: string
  photo: string
  videoUrl: string
}

export interface BlogPostData {
  id: string
  title: string
  slug: string
  publishedAt?: string
  tag: string
  coverImage: string
  excerpt: string
  body: SanityBlogBlock[]
  featured: boolean
  readMinutes: number
}

export interface InterestData {
  id: string
  title: string
  category: string
  description: string
  externalUrl: string
}

export interface PersonalParadigmData {
  settings: PersonalSettingsData
  spotify: SpotifyTrackData[]
  movies: MovieData[]
  media: MediaMomentData[]
  gym: GymEntryData[]
  blogs: BlogPostData[]
  interests: InterestData[]
  hasLiveContent: {
    spotify: boolean
    movies: boolean
    media: boolean
    gym: boolean
    blogs: boolean
    interests: boolean
  }
}

const DEFAULT_SETTINGS: PersonalSettingsData = {
  codename: 'CATALYZED // HONEY',
  headline: 'BEYOND THE CODE',
  manifesto:
    'Soundscapes, cinema frames, heavy iron, unfiltered photos, and essays written after midnight. Not my resume — just the human running the compiler.',
  currentMood: 'Midnight Synth × First Principles',
  gateTitle: 'THRESHOLD // PERSONAL PARADIGM',
  gateMessage:
    'You are stepping outside Pragyey Kumar Gour’s professional engineering portfolio. Beyond this threshold lives a personal creative paradigm — Spotify loops, cinema logs, gym milestones, raw frames, and blogs. Please ask my permission before entering.',
  requirePasskey: false,
  permissionContactNote:
    'Ask Pragyey directly for permission or the paradigm passkey.',
  spotifyProfileUrl: '',
}

const STARTER_SPOTIFY: SpotifyTrackData[] = [
  {
    id: 'starter-sp-1',
    title: 'Midnight Proof Rotation',
    artist: 'Add your Spotify track or playlist in Sanity Studio',
    kind: 'playlist',
    spotifyUrl: '',
    coverImage: '',
    mood: 'Late Night',
    note: 'Paste any open.spotify.com track, album, or playlist URL in Sanity and an interactive playable Spotify player appears right here.',
  },
  {
    id: 'starter-sp-2',
    title: 'Heavy Set / PR Frequency',
    artist: 'Your Gym & Focus Anthems',
    kind: 'track',
    spotifyUrl: '',
    coverImage: '',
    mood: 'Gym PR',
    note: 'High-contrast tracks for top sets, deep coding sprints, and late walks.',
  },
]

const STARTER_MOVIES: MovieData[] = [
  {
    id: 'starter-mv-1',
    title: 'Log Your Cinema Taste',
    director: 'Add your watched films in Sanity Studio',
    year: 2026,
    poster: '',
    rating: 9.5,
    status: 'Masterpiece',
    takeaway:
      'Rate films out of 10, attach posters, and capture the one line or frame that stayed with you.',
  },
]

const STARTER_MEDIA: MediaMomentData[] = [
  {
    id: 'starter-md-1',
    title: 'Raw Frames & Clips',
    mediaType: 'photo',
    image: '',
    videoUrl: '',
    location: 'Anywhere · After Hours',
    caption:
      'Upload random camera roll photos or drop YouTube / Vimeo / MP4 links in Sanity Studio under "Random Photos & Videos".',
  },
]

const STARTER_GYM: GymEntryData[] = [
  {
    id: 'starter-gym-1',
    title: 'Iron & Progressive Overload',
    split: 'PR Milestone',
    metrics: 'Consistency > Motivation',
    story:
      'Track your lifts, bodyweight milestones, training splits, progress photos, and lift videos directly from Sanity Studio.',
    photo: '',
    videoUrl: '',
  },
]

const STARTER_BLOGS: BlogPostData[] = [
  {
    id: 'starter-blog-1',
    title: 'Why I Keep an Alter Ego Outside My Resume',
    slug: 'why-i-keep-an-alter-ego',
    publishedAt: '14 Dec 2026',
    tag: 'Essay',
    coverImage: '',
    excerpt:
      'Engineering portfolios flatten people into bullet points. This corner exists for music, cinema, discipline, and half-formed ideas.',
    body: [
      {
        _key: 'p1',
        _type: 'block',
        style: 'normal',
        children: [
          {
            _key: 's1',
            _type: 'span',
            text: 'A professional portfolio answers what you can build. A personal paradigm answers why you care enough to build in the first place.',
          },
        ],
      },
      {
        _key: 'p2',
        _type: 'block',
        style: 'blockquote',
        children: [
          {
            _key: 's2',
            _type: 'span',
            text: 'Publish your own essays, late-night notes, and stories from Sanity Studio under "Personal Blogs" — they will render right inside this editorial reader.',
          },
        ],
      },
    ],
    featured: true,
    readMinutes: 2,
  },
]

const STARTER_INTERESTS: InterestData[] = [
  {
    id: 'starter-int-1',
    title: 'Sonic Architecture',
    category: 'SOUND',
    description: 'Curating hyper-specific playlists for proofs, lifting, and night walks.',
    externalUrl: '',
  },
  {
    id: 'starter-int-2',
    title: 'Visual Storytelling',
    category: 'CINEMA',
    description: 'Tracking cinematography, pacing, and films worth dissecting twice.',
    externalUrl: '',
  },
  {
    id: 'starter-int-3',
    title: 'Strength & Discipline',
    category: 'IRON',
    description: 'Treating progressive overload like debugging — measure, adapt, execute.',
    externalUrl: '',
  },
]

function mapSettings(raw: SanityPersonalSettings | null): PersonalSettingsData {
  if (!raw) return DEFAULT_SETTINGS
  return {
    codename: raw.codename?.trim() || DEFAULT_SETTINGS.codename,
    headline: raw.headline?.trim() || DEFAULT_SETTINGS.headline,
    manifesto: raw.manifesto?.trim() || DEFAULT_SETTINGS.manifesto,
    currentMood: raw.currentMood?.trim() || DEFAULT_SETTINGS.currentMood,
    gateTitle: raw.gateTitle?.trim() || DEFAULT_SETTINGS.gateTitle,
    gateMessage: raw.gateMessage?.trim() || DEFAULT_SETTINGS.gateMessage,
    requirePasskey: Boolean(raw.requirePasskey),
    permissionContactNote:
      raw.permissionContactNote?.trim() ||
      DEFAULT_SETTINGS.permissionContactNote,
    spotifyProfileUrl: safeHttpUrl(raw.spotifyProfileUrl) ?? '',
  }
}

function mapSpotify(items: SanitySpotifyItem[]): SpotifyTrackData[] {
  return items
    .filter((item) => item.title?.trim())
    .map((item) => ({
      id: item._id,
      title: item.title!.trim(),
      artist: item.artist?.trim() || 'Unknown Artist',
      kind: item.kind?.trim() || 'track',
      spotifyUrl: safeHttpUrl(item.spotifyUrl) ?? '',
      coverImage: safeImageUrl(item.coverImage, 700, 700) || '',
      mood: item.mood?.trim() || 'On Repeat',
      note: item.note?.trim() || '',
    }))
}

function mapMovies(items: SanityMovieEntry[]): MovieData[] {
  return items
    .filter((item) => item.title?.trim())
    .map((item) => ({
      id: item._id,
      title: item.title!.trim(),
      director: item.director?.trim() || '',
      year: typeof item.year === 'number' ? item.year : undefined,
      poster:
        safeImageUrl(item.poster, 720) || safeHttpUrl(item.posterUrl) || '',
      rating: typeof item.rating === 'number' ? item.rating : undefined,
      status: item.status?.trim() || 'Watched',
      watchedDate: formatSanityDate(item.watchedDate),
      takeaway: item.takeaway?.trim() || '',
    }))
}

function mapMedia(items: SanityMediaMoment[]): MediaMomentData[] {
  return items
    .filter((item) => item.title?.trim())
    .map((item) => {
      const videoUrl =
        safeHttpUrl(item.videoUrl) || safeHttpUrl(item.videoClipUrl) || ''
      const mediaType: 'photo' | 'video' =
        item.mediaType === 'video' || Boolean(videoUrl) ? 'video' : 'photo'

      return {
        id: item._id,
        title: item.title!.trim(),
        mediaType,
        image: safeImageUrl(item.image, 1200) || '',
        videoUrl,
        capturedAt: formatSanityDate(item.capturedAt),
        location: item.location?.trim() || '',
        caption: item.caption?.trim() || '',
      }
    })
}

function mapGym(items: SanityGymEntry[]): GymEntryData[] {
  return items
    .filter((item) => item.title?.trim())
    .map((item) => ({
      id: item._id,
      title: item.title!.trim(),
      date: formatSanityDate(item.date),
      split: item.split?.trim() || 'Training',
      metrics: item.metrics?.trim() || '',
      story: item.story?.trim() || '',
      photo: safeImageUrl(item.photo, 1000) || '',
      videoUrl: safeHttpUrl(item.videoUrl) ?? '',
    }))
}

function estimateReadMinutes(blocks: SanityBlogBlock[]) {
  const words = blocks
    .flatMap((block) => block.children?.map((c) => c.text ?? '') ?? [])
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 180))
}

function mapBlogs(items: SanityBlogPost[]): BlogPostData[] {
  return items
    .filter((item) => item.title?.trim())
    .map((item) => {
      const body = Array.isArray(item.body) ? item.body : []
      return {
        id: item._id,
        title: item.title!.trim(),
        slug: item.slug?.trim() || item._id,
        publishedAt: formatSanityDate(item.publishedAt),
        tag: item.tag?.trim() || 'Essay',
        coverImage: safeImageUrl(item.coverImage, 1200) || '',
        excerpt: item.excerpt?.trim() || '',
        body,
        featured: Boolean(item.featured),
        readMinutes: estimateReadMinutes(body),
      }
    })
}

function mapInterests(items: SanityPersonalInterest[]): InterestData[] {
  return items
    .filter((item) => item.title?.trim())
    .map((item) => ({
      id: item._id,
      title: item.title!.trim(),
      category: item.category?.trim() || 'INTEREST',
      description: item.description?.trim() || '',
      externalUrl: safeHttpUrl(item.externalUrl) ?? '',
    }))
}

export function usePersonalParadigm() {
  const [data, setData] = useState<PersonalParadigmData>({
    settings: DEFAULT_SETTINGS,
    spotify: STARTER_SPOTIFY,
    movies: STARTER_MOVIES,
    media: STARTER_MEDIA,
    gym: STARTER_GYM,
    blogs: STARTER_BLOGS,
    interests: STARTER_INTERESTS,
    hasLiveContent: {
      spotify: false,
      movies: false,
      media: false,
      gym: false,
      blogs: false,
      interests: false,
    },
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    getPersonalParadigmBundle()
      .then((bundle) => {
        if (!active || !bundle) return

        const spotify = mapSpotify(bundle.spotify ?? [])
        const movies = mapMovies(bundle.movies ?? [])
        const media = mapMedia(bundle.media ?? [])
        const gym = mapGym(bundle.gym ?? [])
        const blogs = mapBlogs(bundle.blogs ?? [])
        const interests = mapInterests(bundle.interests ?? [])

        setData({
          settings: mapSettings(bundle.settings),
          spotify: spotify.length > 0 ? spotify : STARTER_SPOTIFY,
          movies: movies.length > 0 ? movies : STARTER_MOVIES,
          media: media.length > 0 ? media : STARTER_MEDIA,
          gym: gym.length > 0 ? gym : STARTER_GYM,
          blogs: blogs.length > 0 ? blogs : STARTER_BLOGS,
          interests: interests.length > 0 ? interests : STARTER_INTERESTS,
          hasLiveContent: {
            spotify: spotify.length > 0,
            movies: movies.length > 0,
            media: media.length > 0,
            gym: gym.length > 0,
            blogs: blogs.length > 0,
            interests: interests.length > 0,
          },
        })
      })
      .catch((error) => {
        console.error('Unable to load personal paradigm from Sanity:', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return { data, loading }
}
