import { useEffect, useMemo, useRef, useState } from 'react'
import type { SpotifyTrackData } from '../hooks/usePersonalParadigm'

interface DeckTrack {
  id: string
  title: string
  artist: string
  spotifyUrl: string
  previewUrl: string | null
  durationMs: number
}

interface RetroMusicPlayerProps {
  spotifyItems: SpotifyTrackData[]
  fallbackPlaylistUrl?: string
  autoStart?: boolean
}

function formatSeconds(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return '0:00'
  const whole = Math.floor(sec)
  const mins = Math.floor(whole / 60)
  const rem = whole % 60
  return `${mins}:${String(rem).padStart(2, '0')}`
}

function ReelIcon({ spinning }: { spinning: boolean }) {
  return (
    <div
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#090910] ${
        spinning ? 'animate-[spin_3s_linear_infinite]' : ''
      }`}
    >
      <div className="relative h-5 w-5 rounded-full border border-dashed border-[#ffb703]/70">
        <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80" />
      </div>
    </div>
  )
}

export default function RetroMusicPlayer({
  spotifyItems,
  fallbackPlaylistUrl,
  autoStart = false,
}: RetroMusicPlayerProps) {
  const [tracks, setTracks] = useState<DeckTrack[]>([])
  const [deckTitle, setDeckTitle] = useState('PARADIGM TAPE')
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState<number>(-1)
  const [shuffle, setShuffle] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [blockedAutoplay, setBlockedAutoplay] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(30)
  const [minimized, setMinimized] = useState(false)
  const [listOpen, setListOpen] = useState(false)
  const [search, setSearch] = useState('')

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const autoStartAttempted = useRef(false)

  // Collect unique Spotify URLs from Sanity items
  const sourceUrls = useMemo(() => {
    const urls = spotifyItems
      .map((item) => item.spotifyUrl)
      .filter((u) => Boolean(u))
    if (fallbackPlaylistUrl && !urls.includes(fallbackPlaylistUrl)) {
      urls.push(fallbackPlaylistUrl)
    }
    return Array.from(new Set(urls))
  }, [spotifyItems, fallbackPlaylistUrl])

  useEffect(() => {
    let active = true

    async function loadPlaylist() {
      if (sourceUrls.length === 0) {
        setLoading(false)
        return
      }

      const collected: DeckTrack[] = []
      let resolvedTitle = spotifyItems[0]?.title || 'PARADIGM TAPE'

      for (const url of sourceUrls) {
        try {
          const res = await fetch(
            `/api/spotify-playlist?url=${encodeURIComponent(url)}`,
          )
          if (!res.ok) continue
          const data = (await res.json()) as {
            title?: string
            tracks?: DeckTrack[]
          }
          if (data.title) resolvedTitle = data.title
          if (Array.isArray(data.tracks)) {
            for (const track of data.tracks) {
              if (!collected.some((t) => t.id === track.id)) {
                collected.push(track)
              }
            }
          }
        } catch {
          // Ignore individual playlist fetch failures.
        }
      }

      if (!active) return

      setDeckTitle(resolvedTitle)
      setTracks(collected)

      const playableIndices = collected
        .map((t, idx) => (t.previewUrl ? idx : -1))
        .filter((idx) => idx >= 0)

      if (playableIndices.length > 0) {
        const randomPick =
          playableIndices[Math.floor(Math.random() * playableIndices.length)]
        setCurrentIndex(randomPick)
      } else if (collected.length > 0) {
        setCurrentIndex(0)
      }

      setLoading(false)
    }

    void loadPlaylist()

    return () => {
      active = false
    }
  }, [sourceUrls, spotifyItems])

  const currentTrack =
    currentIndex >= 0 && currentIndex < tracks.length
      ? tracks[currentIndex]
      : null

  // Sync audio element when currentTrack changes
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack?.previewUrl) return

    audio.src = currentTrack.previewUrl
    audio.volume = 0.72
    setCurrentTime(0)

    const shouldPlayNow =
      playing || (autoStart && !autoStartAttempted.current)

    if (shouldPlayNow) {
      autoStartAttempted.current = true
      audio
        .play()
        .then(() => {
          setPlaying(true)
          setBlockedAutoplay(false)
        })
        .catch(() => {
          setPlaying(false)
          setBlockedAutoplay(true)
        })
    }
  }, [currentTrack, autoStart]) // eslint-disable-line react-hooks/exhaustive-deps

  function pickNextIndex(direction: 1 | -1) {
    if (tracks.length === 0) return
    const playable = tracks
      .map((t, idx) => (t.previewUrl ? idx : -1))
      .filter((idx) => idx >= 0)

    if (playable.length === 0) {
      setCurrentIndex((prev) => (prev + direction + tracks.length) % tracks.length)
      return
    }

    if (shuffle && playable.length > 1) {
      const candidates = playable.filter((idx) => idx !== currentIndex)
      const pick = candidates[Math.floor(Math.random() * candidates.length)]
      setCurrentIndex(pick)
      setPlaying(true)
      return
    }

    const pos = playable.indexOf(currentIndex)
    const nextPos =
      pos === -1
        ? 0
        : (pos + direction + playable.length) % playable.length
    setCurrentIndex(playable[nextPos])
    setPlaying(true)
  }

  function togglePlay() {
    const audio = audioRef.current
    if (!audio || !currentTrack?.previewUrl) return

    if (playing) {
      audio.pause()
      setPlaying(false)
      return
    }

    audio
      .play()
      .then(() => {
        setPlaying(true)
        setBlockedAutoplay(false)
      })
      .catch(() => {
        setPlaying(false)
      })
  }

  function selectTrack(index: number) {
    setCurrentIndex(index)
    setBlockedAutoplay(false)
    setPlaying(true)
    const target = tracks[index]
    if (target?.previewUrl && audioRef.current) {
      audioRef.current.src = target.previewUrl
      void audioRef.current.play().catch(() => setPlaying(false))
    }
  }

  function handleSeek(event: React.MouseEvent<HTMLDivElement>) {
    const audio = audioRef.current
    if (!audio || !duration) return
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
    audio.currentTime = ratio * duration
    setCurrentTime(audio.currentTime)
  }

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase()
    const indexed = tracks.map((track, idx) => ({ track, idx }))
    if (!q) return indexed
    return indexed.filter(
      ({ track }) =>
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q),
    )
  }, [tracks, search])

  if (sourceUrls.length === 0 || (!loading && tracks.length === 0)) {
    return null
  }

  const progressPct =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0

  return (
    <aside
      aria-label="Retro playlist player"
      className="fixed bottom-20 right-4 z-40 max-w-[calc(100vw-2rem)] font-mono"
    >
      <audio
        ref={audioRef}
        preload="metadata"
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime)
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
            setDuration(audioRef.current.duration)
          }
        }}
        onEnded={() => pickNextIndex(1)}
      />

      {minimized ? (
        <div className="flex items-center gap-3 border border-[#ffb703]/45 bg-[#101018]/95 px-3.5 py-2.5 shadow-[0_12px_35px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause music' : 'Play music'}
            className="flex h-7 w-7 items-center justify-center border border-[#ffb703]/60 bg-[#ffb703]/15 text-xs text-[#ffb703] hover:bg-[#ffb703] hover:text-black"
          >
            {playing ? '❚❚' : '▶'}
          </button>

          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="max-w-[190px] text-left"
          >
            <p className="truncate text-[11px] font-semibold text-[#ffb703]">
              {loading ? 'LOADING TAPE...' : currentTrack?.title || deckTitle}
            </p>
            <p className="truncate text-[9px] text-white/55">
              {currentTrack?.artist || 'Click to expand deck'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => pickNextIndex(1)}
            aria-label="Next random song"
            className="text-xs text-white/60 hover:text-white"
          >
            ⏭
          </button>
        </div>
      ) : (
        <div className="w-[332px] max-w-full border border-white/20 bg-gradient-to-b from-[#171722] to-[#0c0c13] shadow-[0_18px_60px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
          {/* Metallic Top Bezel */}
          <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-3.5 py-2">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff3b6b]" />
              <span className="max-w-[200px] truncate text-[10px] uppercase tracking-[0.2em] text-white/65">
                DECK // {deckTitle}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {currentTrack?.spotifyUrl && (
                <a
                  href={currentTrack.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[10px] text-[#1db954] hover:underline"
                  title="Open full song on Spotify"
                >
                  SPOTIFY ↗
                </a>
              )}
              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Minimize music player"
                className="border border-white/15 px-1.5 py-0.5 text-[10px] text-white/60 hover:border-white/40 hover:text-white"
              >
                —
              </button>
            </div>
          </div>

          {/* Cassette Reels + Retro Amber OLED Display */}
          <div className="p-3.5">
            <div className="border border-white/10 bg-[#07070b] p-3">
              <div className="mb-3 flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <ReelIcon spinning={playing} />

                <div className="flex flex-1 flex-col items-center justify-center">
                  <div className="flex h-5 items-end gap-1">
                    {[10, 16, 12, 18, 9, 14].map((h, i) => (
                      <span
                        key={i}
                        className={`w-1 transition-all duration-300 ${
                          playing
                            ? 'animate-pulse bg-[#ccff00]'
                            : 'bg-white/20'
                        }`}
                        style={{
                          height: playing ? `${h}px` : '4px',
                          animationDelay: `${i * 90}ms`,
                        }}
                      />
                    ))}
                  </div>
                  <span className="mt-1 text-[9px] uppercase tracking-[0.2em] text-white/40">
                    {shuffle ? 'SHUFFLE' : 'SEQ'} ·{' '}
                    {tracks.length > 0
                      ? `${String(currentIndex + 1).padStart(2, '0')}/${tracks.length}`
                      : '--'}
                  </span>
                </div>

                <ReelIcon spinning={playing} />
              </div>

              {/* OLED Song Info */}
              {loading ? (
                <p className="py-2 text-xs text-[#ffb703]">
                  LOADING PLAYLIST TAPE...
                </p>
              ) : currentTrack ? (
                <div>
                  <p className="truncate text-xs font-bold text-[#ffb703]">
                    {currentTrack.title}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-white/65">
                    {currentTrack.artist}
                  </p>

                  {blockedAutoplay && !playing && (
                    <p className="mt-1 text-[9px] uppercase tracking-widest text-[#ccff00]">
                      Press ▶ to start audio
                    </p>
                  )}

                  {/* Progress / Seek Bar */}
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[9px] tabular-nums text-white/50">
                      {formatSeconds(currentTime)}
                    </span>
                    <div
                      onClick={handleSeek}
                      role="slider"
                      aria-label="Seek track"
                      aria-valuenow={Math.round(currentTime)}
                      aria-valuemin={0}
                      aria-valuemax={Math.round(duration)}
                      tabIndex={0}
                      className="h-1.5 flex-1 cursor-pointer bg-white/15"
                    >
                      <div
                        className="h-full bg-gradient-to-r from-[#ff3b6b] via-[#ffb703] to-[#ccff00]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <span className="text-[9px] tabular-nums text-white/50">
                      {formatSeconds(duration)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-white/55">No playable tracks.</p>
              )}
            </div>

            {/* Tactile Deck Buttons */}
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              <button
                type="button"
                onClick={() => pickNextIndex(-1)}
                aria-label="Previous song"
                className="border border-white/15 bg-white/[0.04] py-2 text-xs text-white/80 transition hover:border-white/40 hover:text-white"
              >
                ⏮
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? 'Pause' : 'Play'}
                className={`border py-2 text-xs font-bold transition ${
                  playing
                    ? 'border-[#ccff00] bg-[#ccff00]/15 text-[#ccff00]'
                    : 'border-[#ff3b6b] bg-[#ff3b6b]/20 text-white hover:bg-[#ff3b6b]'
                }`}
              >
                {playing ? '❚❚' : '▶'}
              </button>
              <button
                type="button"
                onClick={() => pickNextIndex(1)}
                aria-label="Next song"
                className="border border-white/15 bg-white/[0.04] py-2 text-xs text-white/80 transition hover:border-white/40 hover:text-white"
              >
                ⏭
              </button>
              <button
                type="button"
                onClick={() => setShuffle((prev) => !prev)}
                className={`border py-2 text-[9px] uppercase tracking-wider transition ${
                  shuffle
                    ? 'border-[#ffb703]/70 bg-[#ffb703]/15 text-[#ffb703]'
                    : 'border-white/15 text-white/45 hover:text-white'
                }`}
              >
                SHUF
              </button>
              <button
                type="button"
                onClick={() => setListOpen((prev) => !prev)}
                className={`border py-2 text-[9px] uppercase tracking-wider transition ${
                  listOpen
                    ? 'border-[#00d4ff]/70 bg-[#00d4ff]/15 text-[#00d4ff]'
                    : 'border-white/15 text-white/70 hover:text-white'
                }`}
              >
                LIST
              </button>
            </div>

            {/* Expandable Guest Song Picker */}
            {listOpen && (
              <div className="mt-3 border border-white/15 bg-[#07070c]">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${tracks.length} songs...`}
                  className="w-full border-b border-white/10 bg-transparent px-3 py-2 text-[11px] text-white placeholder-white/35 outline-none"
                />
                <ul className="max-h-48 overflow-y-auto divide-y divide-white/[0.06]">
                  {filteredTracks.map(({ track, idx }) => {
                    const isCurrent = idx === currentIndex
                    return (
                      <li key={track.id}>
                        <button
                          type="button"
                          onClick={() => selectTrack(idx)}
                          className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition ${
                            isCurrent
                              ? 'bg-[#ffb703]/15 text-[#ffb703]'
                              : 'text-white/75 hover:bg-white/[0.05]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11px] font-medium">
                              {isCurrent ? '▶ ' : ''}
                              {track.title}
                            </p>
                            <p className="truncate text-[9px] text-white/45">
                              {track.artist}
                            </p>
                          </div>
                          {!track.previewUrl && (
                            <span className="text-[9px] text-white/30">
                              SPOTIFY
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  )
}
