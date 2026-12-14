import { useSyncExternalStore } from 'react'

export type MathFieldMode = 'lorenz' | 'graph' | 'fourier' | 'off'
export type SecretId = '1729' | 'blueprint' | 'terminal' | 'lab' | 'vault'

export interface ToastNotice {
  id: number
  message: string
  accent?: 'red' | 'gold'
}

export interface PortfolioInteractiveState {
  mathMode: MathFieldMode
  firstPrinciples: boolean
  blueprint: boolean
  commandOpen: boolean
  vaultOpen: boolean
  unlockedSecrets: SecretId[]
  toast: ToastNotice | null
}

const STORAGE_KEY = 'pkg_unlocked_secrets_v1'

function loadUnlockedSecrets(): SecretId[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (id): id is SecretId =>
        id === '1729' ||
        id === 'blueprint' ||
        id === 'terminal' ||
        id === 'lab' ||
        id === 'vault',
    )
  } catch {
    return []
  }
}

function saveUnlockedSecrets(secrets: SecretId[]) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(secrets))
  } catch {
    // Ignore storage quota or private browsing errors.
  }
}

let state: PortfolioInteractiveState = {
  mathMode: 'lorenz',
  firstPrinciples: false,
  blueprint: false,
  commandOpen: false,
  vaultOpen: false,
  unlockedSecrets: loadUnlockedSecrets(),
  toast: null,
}

let toastTimer: number | undefined
const listeners = new Set<() => void>()

function emit(next: Partial<PortfolioInteractiveState>) {
  state = { ...state, ...next }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function getSnapshot() {
  return state
}

export function showToast(
  message: string,
  accent: 'red' | 'gold' = 'red',
  duration = 2600,
) {
  if (typeof window !== 'undefined' && toastTimer) {
    window.clearTimeout(toastTimer)
  }

  const id = Date.now()
  emit({ toast: { id, message, accent } })

  if (typeof window !== 'undefined') {
    toastTimer = window.setTimeout(() => {
      if (state.toast?.id === id) {
        emit({ toast: null })
      }
    }, duration)
  }
}

export function unlockSecret(id: SecretId) {
  if (state.unlockedSecrets.includes(id)) return false
  const next = [...state.unlockedSecrets, id]
  saveUnlockedSecrets(next)
  emit({ unlockedSecrets: next })
  return true
}

export function setMathMode(mathMode: MathFieldMode) {
  emit({ mathMode })
}

export function toggleFirstPrinciples(force?: boolean) {
  const next = force ?? !state.firstPrinciples
  emit({ firstPrinciples: next })
  if (next) {
    unlockSecret('1729')
    showToast('Theorem 1729 unlocked — First Principles Mode', 'gold', 3200)
  } else {
    showToast('First Principles Mode off', 'red', 1800)
  }
}

export function toggleBlueprint(force?: boolean) {
  const next = force ?? !state.blueprint
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.blueprint = next ? 'true' : 'false'
  }
  emit({ blueprint: next })
  if (next) {
    unlockSecret('blueprint')
    showToast('Editorial Blueprint Mode enabled', 'gold', 2600)
  } else {
    showToast('Editorial Blueprint Mode off', 'red', 1800)
  }
}

export function setCommandOpen(commandOpen: boolean) {
  if (commandOpen) unlockSecret('terminal')
  emit({ commandOpen })
}

export function openVault() {
  unlockSecret('vault')
  emit({ vaultOpen: true, commandOpen: false })
  showToast('Classified Archive accessed', 'gold', 2800)
}

export function closeVault() {
  emit({ vaultOpen: false })
}

export function usePortfolioInteractive() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}
