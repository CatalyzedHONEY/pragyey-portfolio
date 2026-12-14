export interface MusicMood {
  code: string
  title: string
  frequency: string
  vibe: string
  notes: string
}

export interface InterestItem {
  label: string
  tag: string
  detail: string
}

export const personalVaultData = {
  codename: 'CATALYZED // HONEY',
  headline: 'OFF THE RECORD.',
  subtitle:
    'The unedited mental tabs — late-night music loops, mathematical rabbit holes, and pure unfiltered randomness.',
  musicParadigm: {
    statement:
      'Sound is state-space control. Different problems demand different harmonic textures — from zero-lyric ambient pads during proofs to high-BPM synth grit when shipping at 3 AM.',
    moods: [
      {
        code: '01 / DEEP PROOF',
        title: 'Generative Ambient & Minimal Synth',
        frequency: '146 Hz · Low-Pass Pad',
        vibe: 'Zero lyrics, long decay, pure focus.',
        notes: 'For reading papers, debugging edge cases, and linear algebra.',
      },
      {
        code: '02 / BUILD SPRINT',
        title: 'Dark Synthwave & Electronic',
        frequency: '124 BPM · High Contrast',
        vibe: 'Momentum when turning raw architecture into working code.',
        notes: 'Late-night shipping energy.',
      },
      {
        code: '03 / AFTER HOURS',
        title: 'Lo-Fi / Indie / Cinematic Scores',
        frequency: 'Analog Warmth',
        vibe: 'Decompression after closing 40 browser tabs.',
        notes: 'Walking, thinking, sketching next ideas.',
      },
    ] satisfies MusicMood[],
  },
  interests: [
    {
      label: 'Chaos & Dynamical Systems',
      tag: 'MATHEMATICS',
      detail: 'Strange attractors, phase portraits, and order emerging out of noise.',
    },
    {
      label: 'First-Principles Engineering',
      tag: 'SYSTEMS',
      detail: 'Disliking black boxes — wanting to know how the engine works one layer deeper.',
    },
    {
      label: 'Swiss Brutalism & Micro-Typography',
      tag: 'AESTHETICS',
      detail: 'Sharp grids, monochrome tension, high-contrast negative space, zero clutter.',
    },
    {
      label: 'Startups & Leverage',
      tag: 'BUILDING',
      detail: 'Turning messy real-world workflows (compliance, clinics, workflows) into clean products.',
    },
    {
      label: 'Algorithmic Aesthetics',
      tag: 'COMPUTING',
      detail: 'Graphs, shortest paths, Voronoi geometry, and math that looks alive on screen.',
    },
    {
      label: '2 AM Rabbit Holes',
      tag: 'RANDOMNESS',
      detail: 'Going from "quick lookup" to reading 1970s control theory or compiler internals.',
    },
  ] satisfies InterestItem[],
  randomness: [
    '1729 = 1³ + 12³ = 9³ + 10³ — proof that even taxicabs hide structure.',
    'Current rule of thumb: if I cannot explain the abstraction on a napkin, I do not own it yet.',
    'Favorite debug tactic: explain the bug out loud until the bug gets embarrassed and leaves.',
    'Unpopular opinion: dark mode + 1px borders + good typography beats 95% of flashy 3D templates.',
    'Mental state: 40% math intuition, 40% shipping code, 20% wondering why CSS alignment behaves like a quantum state.',
    'If you found this vault without reading the source code, respect — you actually pay attention to details.',
  ],
  midnightStats: [
    { label: 'Handle', value: 'CatalyzedHONEY' },
    { label: 'Favorite Integer', value: '1729' },
    { label: 'Obsession Level', value: 'First Principles' },
    { label: 'Browser Tabs', value: 'Classified' },
  ],
}
