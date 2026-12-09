import { useEffect, useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { api } from '../api.ts'
import { ProjectList } from './ProjectList.tsx'

export function Showcase() {
  const [projects, setProjects] = useState<ProjectView[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    api
      .projects()
      .then((result) => setProjects(result.projects))
      .catch(() => setFailed(true))
  }, [])

  return (
    <main className="mx-auto max-w-3xl px-6 py-20 sm:py-28">
      <header className="mb-16">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">Lab</p>
        <h1 className="mt-3 font-display text-5xl font-light tracking-tight sm:text-6xl">
          Joaquín Cicetti
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-muted">
          Things I build, running on a small cloud I also built — one ARM box, a lot of
          Docker, and Cloudflare in front.
        </p>
      </header>

      {failed ? (
        <p className="text-ink-muted">Couldn’t load projects right now.</p>
      ) : (
        <ProjectList projects={projects} />
      )}

      <footer className="mt-16 flex justify-between font-mono text-xs text-ink-muted">
        <span>Oracle Ampere A1 · Coolify · OpenTofu</span>
        <a href="https://github.com/JoaquinCicetti" className="hover:text-ink">
          github ↗
        </a>
      </footer>
    </main>
  )
}
