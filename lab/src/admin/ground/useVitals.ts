import { useEffect, useState } from 'react'
import { SAMPLE_MS } from '../../../shared/vitals.ts'
import type { VitalsView } from '../../../shared/vitals.ts'
import { api } from '../../api.ts'

export function useVitals(onUnauthorized: () => void) {
  const [vitals, setVitals] = useState<VitalsView | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function refresh() {
      if (document.hidden) {
        return
      }
      try {
        const next = await api.vitals()
        if (cancelled) {
          return
        }
        setVitals(next)
        setError('')
      } catch (failure) {
        if (cancelled) {
          return
        }
        const message = (failure as Error).message
        if (message === 'unauthorized') {
          onUnauthorized()
        } else {
          setError(message)
        }
      }
    }

    void refresh()
    const timer = setInterval(refresh, SAMPLE_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      cancelled = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [onUnauthorized])

  return { vitals, error }
}
