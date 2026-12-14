import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type {
  BlogPostData,
  MediaMomentData,
  MovieData,
  PersonalParadigmData,
} from '../hooks/usePersonalParadigm'
import { createAmbientSynth, type AmbientPlayer } from '../lib/ambientSynth'
import { resolveVideoEmbed, toSpotifyEmbedUrl } from '../lib/mediaEmbeds'
import PortableBlogBody from './PortableBlogBody'
import RetroMusicPlayer from './RetroMusicPlayer'

type UniverseTab =
  | 'all'
  | 'spotify'
  | 'cinema'
  | 'gallery'
  | 'gym'
  | 'blogs'
  | 'interests'

const TABS: Array<{ id: UniverseTab; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'cinema', label: 'Cinema' },
  { id: 'gallery', label: 'Photos & Video' },
  { id: 'gym', label: 'Gym' },
  { id: 'blogs', label: 'Blogs' },
  { id: 'interests', label: 'Interests' },
]

const studioUrl = (
  import.meta.env.VITE_SANITY_STUDIO_URL ||
  'https://pragyey-portfolio.sanity.studio'
).replace(/\/$/, '')

function TiltMovieCard({ movie }: { movie: MovieData }) {
  const cardRef = useRef<HTMLElement>(null)

  function onMove(event: React.MouseEvent<HTMLElement>) {
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -10
    const ry = ((event.clientX - rect.left) / rect.width - 0.5) * 10
    el.style.transform = `perspective(900px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`
  }

  function onLeave() {
    if (cardRef.current) {
      cardRef.current.style.transform =
        'perspective(900px) rotateX(0deg) rotateY(0deg)'
    }
  }

  return (
    <article
      ref={cardRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="group relative overflow-hidden border border-white/15 bg-white/[0.03] backdrop-blur-xl transition-transform duration-200 hover:border-[#ff3b6b]/60"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-gradient-to-br from-[#1b1035] via-[#0d0d18] to-[#260b1c]">
        {movie.poster ? (
          <img
            src={movie.poster}
            alt={movie.title}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full flex-col justify-between p-6">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#00d4ff]">
              CINEMA FRAME
            </span>
            <p className="artist-display text-3xl font-bold leading-tight text-white/25">
              {movie.title}
            </p>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#05050a] via-transparent to-transparent" />

        {movie.rating != null && (
          <span className="absolute right-3 top-3 border border-[#ccff00]/50 bg-black/75 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-[#ccff00] backdrop-blur-md">
            {movie.rating.toFixed(1)} / 10
          </span>
        )}

        <span className="absolute left-3 top-3 border border-white/20 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-white/80 backdrop-blur-md">
          {movie.status}
        </span>
      </div>

      <div className="p-5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="artist-display text-xl font-bold text-white">
            {movie.title}
          </h3>
          {movie.year && (
            <span className="font-mono text-xs tabular-nums text-white/45">
              {movie.year}
            </span>
          )}
        </div>

        {(movie.director || movie.watchedDate) && (
          <p className="mt-1 font-mono text-[11px] text-[#00d4ff]">
            {movie.director}
            {movie.director && movie.watchedDate ? ' · ' : ''}
            {movie.watchedDate}
          </p>
        )}

        {movie.takeaway && (
          <p className="editorial-font mt-3 text-lg italic leading-snug text-white/75">
            &ldquo;{movie.takeaway}&rdquo;
          </p>
        )}
      </div>
    </article>
  )
}

function MediaModal({
  moment,
  onClose,
}: {
  moment: MediaMomentData
  onClose: () => void
}) {
  const videoInfo = resolveVideoEmbed(moment.videoUrl)

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={moment.title}
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl md:p-8"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-white/15 bg-[#090912] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#00d4ff]">
              {moment.mediaType.toUpperCase()}
              {moment.location ? ` · ${moment.location}` : ''}
              {moment.capturedAt ? ` · ${moment.capturedAt}` : ''}
            </p>
            <h3 className="artist-display mt-1 text-2xl font-bold">
              {moment.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-white/20 px-3.5 py-2 font-mono text-xs uppercase tracking-widest hover:border-[#ff3b6b]"
          >
            Close ×
          </button>
        </div>

        {moment.mediaType === 'video' && videoInfo ? (
          <div className="aspect-video w-full overflow-hidden border border-white/10 bg-black">
            {videoInfo.kind === 'iframe' ? (
              <iframe
                src={videoInfo.src}
                title={moment.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            ) : (
              <video
                src={videoInfo.src}
                controls
                autoPlay
                playsInline
                className="h-full w-full object-contain"
              />
            )}
          </div>
        ) : moment.image ? (
          <div className="overflow-hidden border border-white/10 bg-black">
            <img
              src={moment.image}
              alt={moment.title}
              className="max-h-[65vh] w-full object-contain"
            />
          </div>
        ) : null}

        {moment.caption && (
          <p className="mt-4 text-sm leading-7 text-white/75">
            {moment.caption}
          </p>
        )}
      </div>
    </div>
  )
}

function BlogReaderModal({
  post,
  onClose,
}: {
  post: BlogPostData
  onClose: () => void
}) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={post.title}
      className="fixed inset-0 z-[95] overflow-y-auto bg-[#05050a]/95 px-4 py-10 backdrop-blur-2xl md:px-10"
      onClick={onClose}
    >
      <article
        className="mx-auto max-w-3xl border border-white/15 bg-[#0b0b14]/90 p-6 md:p-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em]">
            <span className="text-[#ccff00]">{post.tag}</span>
            {post.publishedAt && (
              <span className="text-white/45">· {post.publishedAt}</span>
            )}
            <span className="text-white/45">· {post.readMinutes} min read</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="border border-white/20 px-3.5 py-2 font-mono text-xs uppercase tracking-widest hover:border-[#ff3b6b]"
          >
            Close ×
          </button>
        </div>

        <h2 className="artist-display mt-8 text-3xl font-extrabold leading-tight text-white md:text-5xl">
          {post.title}
        </h2>

        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            className="mt-8 max-h-96 w-full border border-white/10 object-cover"
          />
        )}

        <div className="mt-8">
          <PortableBlogBody blocks={post.body} />
        </div>
      </article>
    </div>
  )
}

export default function PersonalUniverse({
  data,
  autoStartMusic = false,
  onLockGate,
}: {
  data: PersonalParadigmData
  autoStartMusic?: boolean
  onLockGate?: () => void
}) {
  const [activeTab, setActiveTab] = useState<UniverseTab>('all')
  const [spotifyMood, setSpotifyMood] = useState('All')
  const [activeMoment, setActiveMoment] = useState<MediaMomentData | null>(null)
  const [activeBlog, setActiveBlog] = useState<BlogPostData | null>(null)
  const [playingSynth, setPlayingSynth] = useState(false)
  const synthRef = useRef<AmbientPlayer | null>(null)

  useEffect(() => {
    return () => {
      synthRef.current?.stop()
    }
  }, [])

  async function toggleSynth() {
    if (!synthRef.current) synthRef.current = createAmbientSynth()
    const next = await synthRef.current.toggle()
    setPlayingSynth(next)
  }

  const spotifyMoods = [
    'All',
    ...Array.from(new Set(data.spotify.map((item) => item.mood))),
  ]
  const visibleSpotify =
    spotifyMood === 'All'
      ? data.spotify
      : data.spotify.filter((item) => item.mood === spotifyMood)

  const showSection = (tab: Exclude<UniverseTab, 'all'>) =>
    activeTab === 'all' || activeTab === tab

  return (
    <div className="relative z-10 min-h-screen pb-32 text-[#f5f3ff]">
      {/* Top Floating Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#05050a]/75 backdrop-blur-xl">
        <div className="container flex h-20 flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="border border-white/15 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/75 transition hover:border-[#00d4ff] hover:text-white"
            >
              ← Portfolio
            </Link>
            <span className="hidden font-mono text-[11px] uppercase tracking-[0.25em] text-[#ccff00] sm:inline">
              {data.settings.codename}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void toggleSynth()}
              className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition ${
                playingSynth
                  ? 'border-[#ccff00] bg-[#ccff00]/15 text-[#ccff00]'
                  : 'border-white/15 text-white/70 hover:border-[#8b5cf6] hover:text-white'
              }`}
            >
              {playingSynth ? 'Ambient Synth ■' : 'Ambient Synth ▶'}
            </button>

            <a
              href={studioUrl}
              target="_blank"
              rel="noreferrer"
              className="border border-white/15 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 transition hover:border-[#ff3b6b] hover:text-white"
            >
              Edit in CMS ↗
            </a>

            {onLockGate && (
              <button
                type="button"
                onClick={onLockGate}
                className="border border-white/15 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45 transition hover:border-white/40 hover:text-white"
              >
                Gate
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Artist Hero */}
      <section className="container pt-14 pb-12 md:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="inline-flex items-center gap-2.5 border border-white/15 bg-white/[0.04] px-4 py-1.5 backdrop-blur-md">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#ccff00]" />
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white/80">
                {data.settings.currentMood}
              </span>
            </div>

            <h1 className="artist-display mt-7 text-5xl font-extrabold leading-[0.9] tracking-tight md:text-8xl">
              <span className="bg-gradient-to-r from-white via-[#e9d5ff] to-[#00d4ff] bg-clip-text text-transparent">
                {data.settings.headline}
              </span>
              <span className="text-[#ff3b6b]">.</span>
            </h1>

            <p className="editorial-font mt-6 max-w-2xl text-2xl italic leading-relaxed text-white/80 md:text-3xl">
              {data.settings.manifesto}
            </p>
          </div>

          {/* Rotating Kinetic Vinyl / Prism Sculpture */}
          <div className="mx-auto flex items-center justify-center">
            <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-white/15 bg-gradient-to-br from-[#8b5cf6]/20 via-[#ff3b6b]/15 to-[#00d4ff]/20 p-4 shadow-[0_0_80px_rgba(139,92,246,0.25)] md:h-64 md:w-64">
              <div className="h-full w-full animate-[spin_18s_linear_infinite] rounded-full border border-dashed border-white/25 p-5">
                <div className="flex h-full w-full items-center justify-center rounded-full border border-white/20 bg-[#05050a]/90">
                  <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-[#ff3b6b] via-[#8b5cf6] to-[#ccff00]" />
                </div>
              </div>
              <span className="pointer-events-none absolute -bottom-3 border border-white/20 bg-[#090912] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.24em] text-[#ccff00]">
                PERSONAL PARADIGM
              </span>
            </div>
          </div>
        </div>

        {/* Kinetic Marquee */}
        <div className="mt-14 overflow-hidden border-y border-white/10 py-3">
          <div className="animate-marquee flex w-max gap-8 whitespace-nowrap font-mono text-xs uppercase tracking-[0.3em] text-white/50">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-8">
                <span>SPOTIFY ROTATION</span>
                <span className="text-[#ff3b6b]">✦</span>
                <span>CINEMA LOGS</span>
                <span className="text-[#00d4ff]">✦</span>
                <span>RAW PHOTOS &amp; MOTION</span>
                <span className="text-[#ccff00]">✦</span>
                <span>GYM JOURNEY</span>
                <span className="text-[#8b5cf6]">✦</span>
                <span>LATE-NIGHT BLOGS</span>
                <span className="text-[#ff3b6b]">✦</span>
                <span>INTERESTS</span>
                <span className="text-[#00d4ff]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container space-y-24">
        {/* 01 / SPOTIFY */}
        {showSection('spotify') && (
          <section id="p-spotify" className="scroll-mt-28">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#1db954]">
                  01 / SPOTIFY PARADIGM
                </p>
                <h2 className="artist-display mt-2 text-3xl font-bold md:text-5xl">
                  Sonic Rotation
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {spotifyMoods.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    onClick={() => setSpotifyMood(mood)}
                    className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest transition ${
                      spotifyMood === mood
                        ? 'border-[#1db954] bg-[#1db954]/15 text-[#1db954]'
                        : 'border-white/15 text-white/50 hover:text-white'
                    }`}
                  >
                    {mood}
                  </button>
                ))}
                {data.settings.spotifyProfileUrl && (
                  <a
                    href={data.settings.spotifyProfileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border border-[#1db954]/50 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-widest text-[#1db954] transition hover:bg-[#1db954] hover:text-black"
                  >
                    Spotify Profile ↗
                  </a>
                )}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {visibleSpotify.map((item) => {
                const embedUrl = toSpotifyEmbedUrl(item.spotifyUrl)
                return (
                  <article
                    key={item.id}
                    className="border border-white/15 bg-white/[0.03] p-6 backdrop-blur-xl transition hover:border-[#1db954]/60"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-white/20 bg-gradient-to-tr from-[#8b5cf6]/40 to-[#ff3b6b]/40">
                        {item.coverImage ? (
                          <img
                            src={item.coverImage}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center font-mono text-xs text-white/70">
                            ♫
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ccff00]">
                            {item.mood} · {item.kind}
                          </span>
                          {item.spotifyUrl && (
                            <a
                              href={item.spotifyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-mono text-[10px] uppercase tracking-widest text-[#1db954] hover:underline"
                            >
                              Open Spotify ↗
                            </a>
                          )}
                        </div>

                        <h3 className="artist-display mt-1 truncate text-xl font-bold">
                          {item.title}
                        </h3>
                        <p className="text-xs text-white/55">{item.artist}</p>
                      </div>
                    </div>

                    {item.note && (
                      <p className="mt-4 text-sm leading-6 text-white/70">
                        {item.note}
                      </p>
                    )}

                    {embedUrl && (
                      <iframe
                        src={embedUrl}
                        title={`${item.title} Spotify player`}
                        height={item.kind === 'playlist' ? 352 : 152}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        className="mt-5 w-full rounded-xl border border-white/10"
                      />
                    )}
                  </article>
                )
              })}
            </div>
          </section>
        )}

        {/* 02 / CINEMA */}
        {showSection('cinema') && (
          <section id="p-cinema" className="scroll-mt-28">
            <div className="mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#ff3b6b]">
                02 / CINEMA LOG
              </p>
              <h2 className="artist-display mt-2 text-3xl font-bold md:text-5xl">
                Films That Left a Mark
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.movies.map((movie) => (
                <TiltMovieCard key={movie.id} movie={movie} />
              ))}
            </div>
          </section>
        )}

        {/* 03 / RANDOM PHOTOS & VIDEOS */}
        {showSection('gallery') && (
          <section id="p-gallery" className="scroll-mt-28">
            <div className="mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#00d4ff]">
                03 / RANDOM FRAMES &amp; MOTION
              </p>
              <h2 className="artist-display mt-2 text-3xl font-bold md:text-5xl">
                Visual Fragments
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.media.map((moment) => (
                <button
                  key={moment.id}
                  type="button"
                  onClick={() => setActiveMoment(moment)}
                  className="group relative overflow-hidden border border-white/15 bg-white/[0.03] text-left backdrop-blur-xl transition hover:border-[#00d4ff]/60"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-[#0e1b2e] via-[#0a0a16] to-[#230e2c]">
                    {moment.image ? (
                      <img
                        src={moment.image}
                        alt={moment.title}
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-mono text-xs uppercase tracking-widest text-white/35">
                        {moment.mediaType === 'video' ? '▶ VIDEO CLIP' : 'FRAME'}
                      </div>
                    )}

                    <span className="absolute left-3 top-3 border border-white/20 bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#00d4ff]">
                      {moment.mediaType === 'video' ? '▶ VIDEO' : 'PHOTO'}
                    </span>
                  </div>

                  <div className="p-5">
                    <h3 className="artist-display text-lg font-bold text-white">
                      {moment.title}
                    </h3>
                    {(moment.location || moment.capturedAt) && (
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-white/45">
                        {moment.location}
                        {moment.location && moment.capturedAt ? ' · ' : ''}
                        {moment.capturedAt}
                      </p>
                    )}
                    {moment.caption && (
                      <p className="mt-3 line-clamp-2 text-xs leading-6 text-white/65">
                        {moment.caption}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 04 / GYM JOURNEY */}
        {showSection('gym') && (
          <section id="p-gym" className="scroll-mt-28">
            <div className="mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#ccff00]">
                04 / GYM JOURNEY
              </p>
              <h2 className="artist-display mt-2 text-3xl font-bold md:text-5xl">
                Iron &amp; Progressive Overload
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {data.gym.map((entry) => (
                <article
                  key={entry.id}
                  className="border border-white/15 bg-white/[0.03] p-6 backdrop-blur-xl transition hover:border-[#ccff00]/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="border border-[#ccff00]/40 bg-[#ccff00]/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-[#ccff00]">
                      {entry.split}
                    </span>
                    {entry.date && (
                      <span className="font-mono text-xs text-white/45">
                        {entry.date}
                      </span>
                    )}
                  </div>

                  <h3 className="artist-display mt-4 text-2xl font-bold">
                    {entry.title}
                  </h3>

                  {entry.metrics && (
                    <p className="mt-2 font-mono text-sm font-semibold tabular-nums text-[#00d4ff]">
                      {entry.metrics}
                    </p>
                  )}

                  {entry.story && (
                    <p className="mt-3 text-sm leading-7 text-white/70">
                      {entry.story}
                    </p>
                  )}

                  {entry.photo && (
                    <img
                      src={entry.photo}
                      alt={entry.title}
                      className="mt-4 max-h-64 w-full border border-white/10 object-cover"
                    />
                  )}

                  {entry.videoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveMoment({
                          id: entry.id,
                          title: entry.title,
                          mediaType: 'video',
                          image: entry.photo,
                          videoUrl: entry.videoUrl,
                          capturedAt: entry.date,
                          location: entry.split,
                          caption: entry.metrics || entry.story,
                        })
                      }
                      className="mt-4 border border-white/20 px-4 py-2 font-mono text-[10px] uppercase tracking-widest text-[#ccff00] hover:border-[#ccff00]"
                    >
                      Watch Lift Clip ▶
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* 05 / BLOGS */}
        {showSection('blogs') && (
          <section id="p-blogs" className="scroll-mt-28">
            <div className="mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#8b5cf6]">
                05 / BLOGS &amp; LATE-NIGHT NOTES
              </p>
              <h2 className="artist-display mt-2 text-3xl font-bold md:text-5xl">
                Unfiltered Essays
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {data.blogs.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setActiveBlog(post)}
                  className="group flex flex-col justify-between border border-white/15 bg-white/[0.03] p-6 text-left backdrop-blur-xl transition hover:border-[#8b5cf6]/70"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-widest">
                      <span className="text-[#8b5cf6]">{post.tag}</span>
                      <span className="text-white/45">
                        {post.publishedAt ? `${post.publishedAt} · ` : ''}
                        {post.readMinutes} min read
                      </span>
                    </div>

                    {post.coverImage && (
                      <img
                        src={post.coverImage}
                        alt={post.title}
                        className="mt-4 h-44 w-full border border-white/10 object-cover"
                      />
                    )}

                    <h3 className="artist-display mt-4 text-2xl font-bold text-white transition group-hover:text-[#e9d5ff]">
                      {post.title}
                    </h3>

                    {post.excerpt && (
                      <p className="mt-3 text-sm leading-7 text-white/65">
                        {post.excerpt}
                      </p>
                    )}
                  </div>

                  <span className="mt-6 inline-block font-mono text-[11px] uppercase tracking-[0.22em] text-[#00d4ff]">
                    Read Essay ↗
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* 06 / INTERESTS */}
        {showSection('interests') && (
          <section id="p-interests" className="scroll-mt-28">
            <div className="mb-8">
              <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#ffb703]">
                06 / INTERESTS &amp; RABBIT HOLES
              </p>
              <h2 className="artist-display mt-2 text-3xl font-bold md:text-5xl">
                Curiosity Matrix
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.interests.map((interest) => (
                <article
                  key={interest.id}
                  className="border border-white/15 bg-white/[0.03] p-6 backdrop-blur-xl transition hover:border-[#ffb703]/60"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#ffb703]">
                    {interest.category}
                  </span>
                  <h3 className="artist-display mt-2 text-xl font-bold">
                    {interest.title}
                  </h3>
                  {interest.description && (
                    <p className="mt-3 text-sm leading-6 text-white/65">
                      {interest.description}
                    </p>
                  )}
                  {interest.externalUrl && (
                    <a
                      href={interest.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-block font-mono text-[10px] uppercase tracking-widest text-[#00d4ff] hover:underline"
                    >
                      Explore ↗
                    </a>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Floating Bottom Universe Dock */}
      <nav
        aria-label="Personal paradigm sections"
        className="fixed bottom-5 left-1/2 z-40 flex max-w-[94vw] -translate-x-1/2 items-center gap-1 overflow-x-auto border border-white/20 bg-[#090912]/85 p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.75)] backdrop-blur-2xl"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id)
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={`whitespace-nowrap px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#ff3b6b] to-[#8b5cf6] text-white'
                : 'text-white/55 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Retro Cassette Mini-Player */}
      <RetroMusicPlayer
        spotifyItems={data.spotify}
        fallbackPlaylistUrl={data.settings.spotifyProfileUrl}
        autoStart={autoStartMusic}
      />

      {activeMoment && (
        <MediaModal
          moment={activeMoment}
          onClose={() => setActiveMoment(null)}
        />
      )}

      {activeBlog && (
        <BlogReaderModal
          post={activeBlog}
          onClose={() => setActiveBlog(null)}
        />
      )}
    </div>
  )
}
