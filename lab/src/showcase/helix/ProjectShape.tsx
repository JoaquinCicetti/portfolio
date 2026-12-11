import { useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { ThreeEvent } from '@react-three/fiber'
import { AdditiveBlending, MathUtils } from 'three'
import type { Group, Object3D, SpriteMaterial } from 'three'
import type { ProjectView } from '../../../shared/types.ts'
import { clamp01, REDUCED_MOTION } from '../motion.ts'
import { Emblem } from './emblems/Emblem.tsx'
import { genomeOf } from './genome.ts'
import { haloTexture } from './halo.ts'
import { EMBLEM_RADIUS, RUNG_ANGLE, rungOfProject, strandPoint } from './layout.ts'

const HIT_RADIUS = 0.95
const HALO_SIZE = 4.2
const REST_SCALE = 0.78
const FOCUS_GAIN = 0.3
const HOVER_GAIN = 0.08
const SCALE_STIFFNESS = 7
const SWAY_ANGLE = 0.35
const SWAY_SPEED = 0.35
const BREATH_SPEED = 0.8
const BREATH_DEPTH = 0.3

interface Props {
  project: ProjectView
  index: number
  focus: RefObject<number>
  onSelect: (id: string) => void
  register: (id: string, object: Object3D | null) => void
}

export function ProjectShape({ project, index, focus, onSelect, register }: Props) {
  const genome = useMemo(() => genomeOf(project), [project])
  const rung = rungOfProject(index)
  const position = strandPoint(rung, 0, EMBLEM_RADIUS)
  const outward = rung * RUNG_ANGLE
  const body = useRef<Group>(null)
  const halo = useRef<SpriteMaterial>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useFrame(({ clock }, delta) => {
    const group = body.current
    const glow = halo.current
    if (!group || !glow) {
      return
    }
    const time = clock.elapsedTime + index * 1.7
    const nearness = clamp01(1 - Math.abs(focus.current - index))

    const hoverGain = hovered ? HOVER_GAIN : 0
    const targetScale = REST_SCALE + nearness * FOCUS_GAIN + hoverGain
    const scale = MathUtils.damp(group.scale.x, targetScale, SCALE_STIFFNESS, delta)
    group.scale.setScalar(scale)

    if (!REDUCED_MOTION) {
      group.rotation.y = SWAY_ANGLE * Math.sin(time * SWAY_SPEED)
    }

    const canBreathe = genome.breathes && !REDUCED_MOTION
    const breath = canBreathe ? 1 + Math.sin(time * BREATH_SPEED) * BREATH_DEPTH : 1
    glow.opacity = genome.glow * breath * (0.45 + nearness * 0.55)
  })

  function enter(event: ThreeEvent<MouseEvent>) {
    event.stopPropagation()
    onSelect(project.id)
  }

  function hover(event: ThreeEvent<PointerEvent>) {
    event.stopPropagation()
    setHovered(true)
  }

  return (
    <group
      position={position}
      rotation={[0, outward, 0]}
      ref={(node) => register(project.id, node)}
    >
      <sprite scale={[HALO_SIZE, HALO_SIZE, 1]}>
        <spriteMaterial
          ref={halo}
          map={haloTexture()}
          color={genome.color}
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
        />
      </sprite>
      <group ref={body}>
        <Emblem form={genome.form} color={genome.color} />
      </group>
      <mesh onClick={enter} onPointerOver={hover} onPointerOut={() => setHovered(false)}>
        <sphereGeometry args={[HIT_RADIUS, 16, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}
