let printed = false

export function initConsoleEasterEgg() {
  if (printed || typeof window === 'undefined') return
  printed = true

  console.log(
    '%c PKG. %c MATHEMATICS × TECHNOLOGY × INTELLIGENCE ',
    'background:#e5232d;color:#ffffff;font-weight:800;font-size:14px;padding:4px 8px;',
    'background:#111111;color:#d6ad54;font-weight:600;font-size:11px;padding:4px 8px;border:1px solid #333;',
  )
  console.log(
    '%cCurious? Try Ctrl+K (or ⌘K), type "1729", triple-click the red dot, or whisper the catalyst ("honey")...',
    'color:#99958f;font-size:11px;font-family:monospace;',
  )
}
