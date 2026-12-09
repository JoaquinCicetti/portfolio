import { useCallback, useEffect, useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { api } from '../api.ts'

const REFRESH_MS = 10_000

export function useAdminProjects(onUnauthorized: () => void) {
  const [projects, setProjects] = useState<ProjectView[]>([])
  const [mockCoolify, setMockCoolify] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try {
      const result = await api.adminProjects()
      setProjects(result.projects)
      setMockCoolify(result.mockCoolify)
    } catch (failure) {
      const message = (failure as Error).message
      if (message === 'unauthorized') {
        onUnauthorized()
      } else {
        setError(message)
      }
    }
  }, [onUnauthorized])

  useEffect(() => {
    void refresh()
    const timer = setInterval(refresh, REFRESH_MS)
    return () => clearInterval(timer)
  }, [refresh])

  async function run(id: string, action: () => Promise<unknown>) {
    setBusyId(id)
    setError('')
    try {
      await action()
      await refresh()
    } catch (failure) {
      setError((failure as Error).message)
    } finally {
      setBusyId(null)
    }
  }

  return { projects, mockCoolify, busyId, error, run, refresh }
}
