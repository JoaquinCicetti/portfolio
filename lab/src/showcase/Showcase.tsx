import { useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { HelixSection } from './HelixSection.tsx'
import { loadHelixScene } from './loadHelixScene.ts'
import { MissingNotice } from './MissingNotice.tsx'
import { ProjectList } from './ProjectList.tsx'
import { SceneBoundary } from './SceneBoundary.tsx'
import { SceneLoading } from './SceneLoading.tsx'
import { useProjects } from './useProjects.ts'
import { isRoomAddress, useDeadRoomAddress } from './useDeadRoomAddress.ts'
import { hasWebGL } from './webgl.ts'

const CAN_RENDER_HELIX = hasWebGL()

if (CAN_RENDER_HELIX) {
  void loadHelixScene()
}

function HelixPlaceholder() {
  return (
    <div className="relative h-screen">
      <SceneLoading />
    </div>
  )
}

function PlainList({ projects }: { projects: ProjectView[] | null }) {
  return (
    <div className="mx-auto max-w-3xl px-6">
      <ProjectList projects={projects} />
    </div>
  )
}

function PlainProjects({ projects }: { projects: ProjectView[] | null }) {
  const deadAddress = useDeadRoomAddress(projects !== null && isRoomAddress())

  return (
    <>
      <MissingNotice shown={deadAddress.wasDead} onDismiss={deadAddress.dismiss} />
      <PlainList projects={projects} />
    </>
  )
}

interface ProjectsProps {
  projects: ProjectView[] | null
  onSceneFail: () => void
}

function Projects({ projects, onSceneFail }: ProjectsProps) {
  if (!CAN_RENDER_HELIX) {
    return <PlainProjects projects={projects} />
  }
  if (projects === null) {
    return <HelixPlaceholder />
  }
  if (projects.length === 0) {
    return (
      <p className="mx-auto max-w-3xl px-6 text-ink-muted">Nothing on show right now.</p>
    )
  }
  return (
    <SceneBoundary fallback={<PlainProjects projects={projects} />} onFail={onSceneFail}>
      <HelixSection projects={projects} />
      <div className="sr-only">
        <ProjectList projects={projects} tabbable={false} />
      </div>
    </SceneBoundary>
  )
}

export function Showcase() {
  const { projects, failed } = useProjects()
  const hasProjects = projects !== null && projects.length > 0
  const [sceneFailed, setSceneFailed] = useState(false)
  const showsHelix = CAN_RENDER_HELIX && hasProjects && !failed && !sceneFailed

  return (
    <main>
      <header className="mx-auto flex min-h-[62vh] max-w-3xl flex-col justify-end px-6 pb-16 pt-24">
        <p className="font-script text-4xl text-accent-soft">Lab</p>
        <h1 className="mt-2 font-display text-6xl leading-none sm:text-8xl">
          Joaquín Cicetti
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-muted">
          Things I build, running on a small cloud I also built — one ARM box, a lot of
          Docker, and Cloudflare in front.
        </p>
        {showsHelix ? (
          <p className="mt-10 font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
            Scroll the strand ↓
          </p>
        ) : null}
      </header>

      {failed ? (
        <p className="mx-auto max-w-3xl px-6 text-ink-muted">
          Couldn’t load projects right now.
        </p>
      ) : (
        <Projects projects={projects} onSceneFail={() => setSceneFailed(true)} />
      )}

      <footer className="mx-auto flex max-w-3xl justify-between px-6 py-16 font-mono text-xs text-ink-muted">
        <span>Oracle Ampere A1 · Coolify · OpenTofu</span>
        <a href="https://github.com/JoaquinCicetti" className="hover:text-ink">
          github ↗
        </a>
      </footer>
    </main>
  )
}
