import { useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { HelixSection } from './HelixSection.tsx'
import { loadHelixScene } from './loadHelixScene.ts'
import { MissingNotice } from './MissingNotice.tsx'
import { ProjectList } from './ProjectList.tsx'
import { SceneBoundary } from './SceneBoundary.tsx'
import { SceneLoading } from './SceneLoading.tsx'
import { SiteFooter } from './site/SiteFooter.tsx'
import { SiteHeader } from './site/SiteHeader.tsx'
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
  if (!CAN_RENDER_HELIX) {
    return <PlainProjects projects={projects} />
  }
  if (projects === null) {
    return <HelixPlaceholder />
  }
  if (projects.length === 0) {
    return <p className="px-6 text-ink-muted sm:px-14">Nothing on show right now.</p>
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
      <SiteHeader showsScrollHint={showsHelix} />

      {failed ? (
        <p className="px-6 text-ink-muted sm:px-14">Couldn’t load projects right now.</p>
      ) : (
        <Projects projects={projects} onSceneFail={() => setSceneFailed(true)} />
      )}

      <SiteFooter />
    </main>
  )
}
