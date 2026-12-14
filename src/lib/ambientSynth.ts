export interface AmbientPlayer {
  isPlaying: boolean
  toggle: () => Promise<boolean>
  stop: () => void
}

export function createAmbientSynth(): AmbientPlayer {
  let ctx: AudioContext | null = null
  let master: GainNode | null = null
  let oscList: OscillatorNode[] = []
  let lfo: OscillatorNode | null = null
  let playing = false

  function teardown() {
    oscList.forEach((osc) => {
      try {
        osc.stop()
        osc.disconnect()
      } catch {
        // Ignore already stopped oscillators.
      }
    })
    oscList = []

    if (lfo) {
      try {
        lfo.stop()
        lfo.disconnect()
      } catch {
        // Ignore already stopped LFO.
      }
      lfo = null
    }

    if (master) {
      master.disconnect()
      master = null
    }

    playing = false
  }

  async function start() {
    if (typeof window === 'undefined') return false
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext

    if (!AudioCtx) return false

    if (!ctx) {
      ctx = new AudioCtx()
    }
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 1.4)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(420, ctx.currentTime)
    filter.Q.setValueAtTime(1.2, ctx.currentTime)

    // Warm D-minor 9 ambient pad (146.83 Hz, 220 Hz, 261.63 Hz, 329.63 Hz)
    const freqs = [146.83, 220.0, 261.63, 329.63]
    const nextOscs: OscillatorNode[] = freqs.map((freq, index) => {
      const osc = ctx!.createOscillator()
      osc.type = index % 2 === 0 ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(freq, ctx!.currentTime)
      osc.detune.setValueAtTime((index - 1.5) * 4, ctx!.currentTime)

      const voiceGain = ctx!.createGain()
      voiceGain.gain.setValueAtTime(index === 0 ? 0.45 : 0.2, ctx!.currentTime)

      osc.connect(voiceGain)
      voiceGain.connect(filter)
      osc.start()
      return osc
    })

    const filterLfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    filterLfo.type = 'sine'
    filterLfo.frequency.setValueAtTime(0.11, ctx.currentTime)
    lfoGain.gain.setValueAtTime(160, ctx.currentTime)
    filterLfo.connect(lfoGain)
    lfoGain.connect(filter.frequency)
    filterLfo.start()

    filter.connect(gain)
    gain.connect(ctx.destination)

    master = gain
    oscList = nextOscs
    lfo = filterLfo
    playing = true
    return true
  }

  function stop() {
    if (!ctx || !master) {
      teardown()
      return
    }

    const currentCtx = ctx
    const currentMaster = master
    try {
      currentMaster.gain.cancelScheduledValues(currentCtx.currentTime)
      currentMaster.gain.setValueAtTime(
        Math.max(currentMaster.gain.value, 0.001),
        currentCtx.currentTime,
      )
      currentMaster.gain.exponentialRampToValueAtTime(
        0.0001,
        currentCtx.currentTime + 0.35,
      )
    } catch {
      // Ignore gain ramp error.
    }

    window.setTimeout(() => {
      teardown()
    }, 360)
  }

  return {
    get isPlaying() {
      return playing
    },
    async toggle() {
      if (playing) {
        stop()
        return false
      }
      return start()
    },
    stop,
  }
}
