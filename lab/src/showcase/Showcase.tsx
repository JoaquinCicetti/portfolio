import { useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { CircuitSection } from './CircuitSection.tsx'
import { loadCircuitScene } from './loadCircuitScene.ts'
import { MissingNotice } from './MissingNotice.tsx'
import { ProjectList } from './ProjectList.tsx'
import { SceneBoundary } from './SceneBoundary.tsx'
import { SceneLoading } from './SceneLoading.tsx'
import { SiteFooter } from './site/SiteFooter.tsx'
import { SiteHeader } from './site/SiteHeader.tsx'
import { useProjects } from './useProjects.ts'
import { isRoomAddress, useDeadRoomAddress } from './useDeadRoomAddress.ts'
import { hasWebGL } from './webgl.ts'

const CAN_RENDER_SCENE = hasWebGL()

if (CAN_RENDER_SCENE) {
  void loadCircuitScene()
}

function ScenePlaceholder() {
  return (
    <div className="relative h-screen">
      <SceneLoading />
    </div>
  )
}

function PlainList({ projects }: { projects: ProjectView[] | null }) {
  return (
    <div className="max-w-3xl px-6 sm:px-14">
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
  if (!CAN_RENDER_SCENE) {
    return <PlainProjects projects={projects} />
  }
  if (projects === null) {
    return <ScenePlaceholder />
  }
  if (projects.length === 0) {
    return <p className="px-6 text-ink-muted sm:px-14">Nothing on show right now.</p>
  }
  return (
    <SceneBoundary fallback={<PlainProjects projects={projects} />} onFail={onSceneFail}>
      <CircuitSection projects={projects} />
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
  const showsScene = CAN_RENDER_SCENE && hasProjects && !failed && !sceneFailed

  return (
    <main>
      <SiteHeader showsScrollHint={showsScene} />

      {failed ? (
        <p className="px-6 text-ink-muted sm:px-14">Couldn’t load projects right now.</p>
      ) : (
        <Projects projects={projects} onSceneFail={() => setSceneFailed(true)} />
      )}

      <SiteFooter />
    </main>
  )
}
