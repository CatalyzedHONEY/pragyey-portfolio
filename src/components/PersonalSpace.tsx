import { useEffect, useState } from 'react'
import { usePersonalParadigm } from '../hooks/usePersonalParadigm'
import { unlockSecret } from '../lib/portfolioState'
import PersonalAuroraCanvas from './PersonalAuroraCanvas'
import PersonalGate from './PersonalGate'
import PersonalUniverse from './PersonalUniverse'

export default function PersonalSpace() {
  const { data, loading } = usePersonalParadigm()
  const [authorized, setAuthorized] = useState(false)
  const [enteredViaClick, setEnteredViaClick] = useState(false)
  const [serverHasPasskey, setServerHasPasskey] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    let active = true

    fetch('/api/personal-auth?action=status', { credentials: 'same-origin' })
      .then(async (res) => {
        const isJson = res.headers
          .get('content-type')
          ?.includes('application/json')
        if (!isJson || !res.ok) return null
        return (await res.json()) as {
          authorized?: boolean
          passkeyConfigured?: boolean
        }
      })
      .then((status) => {
        if (!active || !status) return
        if (status.authorized) {
          setAuthorized(true)
          unlockSecret('vault')
        }
        setServerHasPasskey(Boolean(status.passkeyConfigured))
      })
      .catch(() => {
        // Ignore in plain Vite dev mode where serverless API isn't mounted.
      })
      .finally(() => {
        if (active) setAuthChecked(true)
      })

    return () => {
      active = false
    }
  }, [])

  function handleUnlock() {
    unlockSecret('vault')
    setEnteredViaClick(true)
    setAuthorized(true)
  }

  function handleReturnToGate() {
    setAuthorized(false)
    setEnteredViaClick(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="relative min-h-screen bg-[#05050a]">
      <PersonalAuroraCanvas />

      {!authChecked || loading ? (
        <main className="relative z-10 flex min-h-screen items-center justify-center text-[#f5f3ff]">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[#8b5cf6]">
            Entering Paradigm...
          </p>
        </main>
      ) : authorized ? (
        <PersonalUniverse
          data={data}
          autoStartMusic={enteredViaClick}
          onLockGate={handleReturnToGate}
        />
      ) : (
        <PersonalGate
          settings={data.settings}
          passkeyRequired={data.settings.requirePasskey}
          serverHasPasskey={serverHasPasskey}
          onUnlock={handleUnlock}
        />
      )}
    </div>
  )
}
