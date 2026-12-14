import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { FocusLabel } from './FocusLabel.tsx'
import { scrollStepOf } from './framing.ts'
import { loadCircuitScene } from './loadCircuitScene.ts'
import { ProgressRail } from './ProgressRail.tsx'
import { MissingNotice } from './MissingNotice.tsx'
import { REDUCED_MOTION } from './motion.ts'
import { ProjectRoom } from './room/ProjectRoom.tsx'
import { useRoomSettled } from './room/useRoomSettled.ts'
import { useElementSize } from './scene/useElementSize.ts'
import { SceneLoading } from './SceneLoading.tsx'
import { useCircuitScroll } from './useCircuitScroll.ts'
import { isRoomAddress, useDeadRoomAddress } from './useDeadRoomAddress.ts'
import { useSceneStart } from './useSceneStart.ts'
import { useSelectedProject } from './useSelectedProject.ts'
import { useStageInView } from './useStageInView.ts'

const CircuitScene = lazy(loadCircuitScene)

const SEAM_CLASS =
  'pointer-events-none absolute inset-x-0 z-10 h-[30vh] from-paper to-transparent'

export function CircuitSection({ projects }: { projects: ProjectView[] }) {
  const sectionRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const hasOpenedBefore = useRef(false)
  const lastRoom = useRef<ProjectView | null>(null)
  const enterButton = useRef<HTMLButtonElement>(null)
  const wasInside = useRef(false)
  const [sceneReady, setSceneReady] = useState(false)
  const markSceneReady = useCallback(() => setSceneReady(true), [])

  const stageSize = useElementSize(stageRef)
  const isMeasured = stageSize !== null
  const step = stageSize ? scrollStepOf(stageSize) : 0
  const travel = step * (projects.length - 1)
  const sectionHeight = stageSize ? `${stageSize.height + travel}px` : '100vh'
  const { progress, focused, scrollToIndex } = useCircuitScroll({
    sectionRef,
    stageRef,
    count: projects.length,
    step,
  })
  const { selectedId, select, close } = useSelectedProject()

  const selectedIndex = projects.findIndex((project) => project.id === selectedId)
  const isInside = selectedIndex >= 0
  if (isInside) {
    lastRoom.current = projects[selectedIndex]
  }
  const focusedProject = projects[focused]
  const glide: ScrollBehavior = REDUCED_MOTION ? 'instant' : 'smooth'
  const roomProject = lastRoom.current ?? focusedProject

  const deadAddress = useDeadRoomAddress(isRoomAddress() && !isInside)
  const sceneStarted = useSceneStart(isRoomAddress())
  const stageInView = useStageInView(sectionRef)
  const roomSettled = useRoomSettled(isInside)
  const isWatched = stageInView && !roomSettled

  useEffect(() => {
    if (selectedIndex < 0 || !isMeasured) {
      return
    }
    const shouldGlide = hasOpenedBefore.current && !REDUCED_MOTION
    scrollToIndex(selectedIndex, shouldGlide ? 'smooth' : 'instant')
    hasOpenedBefore.current = true
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedIndex, isMeasured, scrollToIndex])

  useEffect(() => {
    hasOpenedBefore.current = true
  }, [])

  useEffect(() => {
    const justLeft = wasInside.current && !isInside
    if (justLeft) {
      enterButton.current?.focus({ preventScroll: true })
    }
    wasInside.current = isInside
  }, [isInside])

  return (
    <>
      <section
        ref={sectionRef}
        aria-label="Projects"
        className="relative"
        style={{ height: sectionHeight }}
      >
        <div aria-hidden="true" className={`${SEAM_CLASS} top-0 bg-linear-to-b`} />
        <div ref={stageRef} className="sticky top-0 h-screen overflow-hidden">
          {sceneReady ? null : <SceneLoading />}
          <div className={`scene absolute inset-0 ${sceneReady ? 'scene-ready' : ''}`}>
            <Suspense fallback={null}>
              {sceneStarted ? (
                <CircuitScene
                  projects={projects}
                  progress={progress}
                  selectedId={isInside ? selectedId : null}
                  onSelect={select}
                  active={isWatched}
                  onReady={markSceneReady}
                />
              ) : null}
            </Suspense>
          </div>
          {focusedProject && !isInside ? (
            <>
              <FocusLabel
                project={focusedProject}
                position={focused + 1}
                total={projects.length}
                onEnter={select}
                enterButton={enterButton}
              />
              <ProgressRail
                projects={projects}
                focused={focused}
                onPick={(index) => scrollToIndex(index, glide)}
              />
            </>
          ) : null}
        </div>
        <div
          aria-hidden="true"
          className={`${SEAM_CLASS} bottom-0 hidden bg-linear-to-t sm:block`}
        />
      </section>
      <MissingNotice shown={deadAddress.wasDead} onDismiss={deadAddress.dismiss} />
      {roomProject ? (
        <ProjectRoom project={roomProject} open={isInside} onClose={close} />
      ) : null}
    </>
  )
}
