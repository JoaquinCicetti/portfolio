import { useCallback, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { Group, Object3D } from 'three'
import type { ProjectView } from '../../../shared/types.ts'
import { REDUCED_MOTION } from '../motion.ts'
import { Backdrop } from './Backdrop.tsx'
import { CameraRig } from './CameraRig.tsx'
import { Dust } from './Dust.tsx'
import {
  EMBLEM_RADIUS,
  focusedRung,
  RUNG_ANGLE,
  RUNG_RISE,
  rungOfProject,
  strandPoint,
} from './layout.ts'
import { ProjectShape } from './ProjectShape.tsx'
import { Strands } from './Strands.tsx'

const TILT = 0.14
const WIDE_ASPECT = 1.15
const SIDE_OFFSET = 2
const NARROW_ASPECT = 0.8
const NARROW_LIFT = 1.4
const SWAY_ANGLE = 0.1
const SWAY_SPEED = 0.2
const SCROLL_STIFFNESS = 6

export interface HelixProps {
  projects: ProjectView[]
  progress: RefObject<number>
  selectedId: string | null
  onSelect: (id: string) => void
}

export function Helix({ projects, progress, selectedId, onSelect }: HelixProps) {
  const spin = useRef<Group>(null)
  const eased = useRef(progress.current)
  const focus = useRef(0)
  const shapes = useRef(new Map<string, Object3D>())
  const aspect = useThree((state) => state.viewport.aspect)
  const offsetX = aspect > WIDE_ASPECT ? SIDE_OFFSET : 0
  const offsetY = aspect < NARROW_ASPECT ? NARROW_LIFT : 0

  const register = useCallback((id: string, object: Object3D | null) => {
    if (object) {
      shapes.current.set(id, object)
      return
    }
    shapes.current.delete(id)
  }, [])

  useFrame(({ clock }, delta) => {
    const group = spin.current
    if (!group) {
      return
    }
    const damped = MathUtils.damp(
      eased.current,
      progress.current,
      SCROLL_STIFFNESS,
      delta,
    )
    eased.current = REDUCED_MOTION ? progress.current : damped

    focus.current = eased.current * Math.max(projects.length - 1, 0)

    const rung = focusedRung(eased.current, projects.length)
    const sway = REDUCED_MOTION
      ? 0
      : SWAY_ANGLE * Math.sin(clock.elapsedTime * SWAY_SPEED)
    group.rotation.y = sway - rung * RUNG_ANGLE
    group.position.y = rung * RUNG_RISE
  })

  return (
    <>
      <Backdrop projects={projects} progress={eased} />
      <Dust projects={projects} progress={eased} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 6]} intensity={1.7} />
      <directionalLight position={[-5, -2, 3]} intensity={0.6} color="#7d9be0" />
      <group position={[offsetX, offsetY, 0]} rotation={[0, 0, TILT]}>
        <group ref={spin}>
          <Strands projectCount={projects.length} />
          {projects.map((project, index) => (
            <ProjectShape
              key={project.id}
              project={project}
              index={index}
              position={strandPoint(rungOfProject(index), 0, EMBLEM_RADIUS)}
              facing={rungOfProject(index) * RUNG_ANGLE}
              focus={focus}
              onSelect={onSelect}
              register={register}
            />
          ))}
        </group>
      </group>
      <CameraRig shapes={shapes} selectedId={selectedId} />
    </>
  )
}
