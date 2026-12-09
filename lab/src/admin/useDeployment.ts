import { useEffect, useState } from 'react'
import type { DeploymentView } from '../../shared/types.ts'
import { api } from '../api.ts'

const POLL_MS = 1500
const RETRY_MS = 3000

function isActive(deployment: DeploymentView) {
  return deployment.status === 'queued' || deployment.status === 'in_progress'
}

export function useDeployment(uuid: string, onFinished: () => void) {
  const [deployment, setDeployment] = useState<DeploymentView | null>(null)

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>

    async function poll() {
      try {
        const next = await api.deployment(uuid)
        if (cancelled) {
          return
        }
        setDeployment(next)
        if (isActive(next)) {
          timer = setTimeout(poll, POLL_MS)
        } else {
          onFinished()
        }
      } catch {
        if (!cancelled) {
          timer = setTimeout(poll, RETRY_MS)
        }
      }
    }

    void poll()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [uuid, onFinished])

  return deployment
}
