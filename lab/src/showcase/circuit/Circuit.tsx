import { useCallback, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import type { Group, Object3D } from 'three'
import { BOARD_TILT, SPACING } from '../framing.ts'
import { REDUCED_MOTION, TOUCH_SCROLL } from '../motion.ts'
import { Backdrop } from '../scene/Backdrop.tsx'
import { CameraRig } from '../scene/CameraRig.tsx'
import { Dust } from '../scene/Dust.tsx'
import type { ProjectView } from '../../../shared/types.ts'
import { ProjectShape } from '../scene/ProjectShape.tsx'
import { Board } from './Board.tsx'
import { chipX, chipY, emblemPosition } from './layout.ts'
import { buildNets } from './nets.ts'
import { Package } from './package/Package.tsx'
import { packageOf } from './packages.ts'
import { Pulses } from './Pulses.tsx'
import { Traces } from './Traces.tsx'

const TWIST = 0.1
const WIDE_ASPECT = 1.15
const SIDE_OFFSET = 1.9
const NARROW_ASPECT = 0.8
const NARROW_LIFT = 1.2
const SWAY_ANGLE = 0.05
const SWAY_SPEED = 0.2
const SCROLL_STIFFNESS = 12
const FOLLOWS_SCROLL_EXACTLY = REDUCED_MOTION || TOUCH_SCROLL

export interface CircuitProps {
  projects: ProjectView[]
  progress: RefObject<number>
  selectedId: string | null
  onSelect: (id: string) => void
}

export function Circuit({ projects, progress, selectedId, onSelect }: CircuitProps) {
  const slide = useRef<Group>(null)
  const board = useRef<Group>(null)
  const eased = useRef(progress.current)
  const focus = useRef(0)
  const shapes = useRef(new Map<string, Object3D>())
  const aspect = useThree((state) => state.viewport.aspect)
  const offsetX = aspect > WIDE_ASPECT ? SIDE_OFFSET : 0
  const offsetY = aspect < NARROW_ASPECT ? NARROW_LIFT : 0
  const count = projects.length
  const nets = useMemo(() => buildNets(count), [count])

  const register = useCallback((id: string, object: Object3D | null) => {
    if (object) {
      shapes.current.set(id, object)
      return
    }
    shapes.current.delete(id)
  }, [])

  useFrame(({ clock }, delta) => {
    const group = slide.current
    const tilt = board.current
    if (!group || !tilt) {
      return
    }
    const damped = MathUtils.damp(
      eased.current,
      progress.current,
      SCROLL_STIFFNESS,
      delta,
    )
    eased.current = FOLLOWS_SCROLL_EXACTLY ? progress.current : damped
    focus.current = eased.current * Math.max(count - 1, 0)
    group.position.y = focus.current * SPACING

    const sway = REDUCED_MOTION
      ? 0
      : SWAY_ANGLE * Math.sin(clock.elapsedTime * SWAY_SPEED)
    tilt.rotation.y = sway - TWIST
  })

  return (
    <>
      <Backdrop projects={projects} progress={eased} />
      <Dust projects={projects} progress={eased} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 4, 6]} intensity={1.7} />
      <directionalLight position={[-5, -2, 3]} intensity={0.6} color="#7d9be0" />
      <group position={[offsetX, offsetY, 0]}>
        <group ref={board} rotation={[BOARD_TILT, -TWIST, 0]}>
          <group ref={slide}>
            <Board projectCount={count} />
            <Traces nets={nets} />
            <Pulses nets={nets} />
            {projects.map((project, index) => (
              <Package
                key={project.id}
                index={index}
                x={chipX(index)}
                y={chipY(index)}
                color={project.color}
              />
            ))}
            {projects.map((project, index) => (
              <ProjectShape
                key={project.id}
                project={project}
                index={index}
                position={emblemPosition(index)}
                facing={0}
                emblemScale={packageOf(index).emblemScale}
                focus={focus}
                onSelect={onSelect}
                register={register}
              />
            ))}
          </group>
        </group>
      </group>
      <CameraRig shapes={shapes} selectedId={selectedId} />
    </>
  )
}
