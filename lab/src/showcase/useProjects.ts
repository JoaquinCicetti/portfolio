import { useEffect, useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { api } from '../api.ts'

export function useProjects() {
  const [projects, setProjects] = useState<ProjectView[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api
      .projects()
      .then((result) => setProjects(result.projects))
      .catch(() => setFailed(true))
  }, [])

  return { projects, failed }
}
