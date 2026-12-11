import { useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  ShaderMaterial,
} from 'three'
import type { ProjectView } from '../../../shared/types.ts'
import { REDUCED_MOTION } from '../motion.ts'
import { DUST_FRAGMENT, DUST_VERTEX } from './dustShader.ts'
import { tintAt } from './tint.ts'

const COUNT = 420
const SPREAD_X = 22
const SPREAD_Z = 16
const HEIGHT = 18
const RISE_SPEED = 0.12
const SCROLL_TRAVEL = 9

interface Props {
  projects: ProjectView[]
  progress: RefObject<number>
}

function scatter() {
  const positions = new Float32Array(COUNT * 3)
  const sizes = new Float32Array(COUNT)
  for (let index = 0; index < COUNT; index += 1) {
    positions[index * 3] = (Math.random() - 0.5) * SPREAD_X
    positions[index * 3 + 1] = Math.random() * HEIGHT
    positions[index * 3 + 2] = (Math.random() - 0.7) * SPREAD_Z
    sizes[index] = 0.4 + Math.random()
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1))
  return geometry
}

export function Dust({ projects, progress }: Props) {
  const geometry = useMemo(scatter, [])
  const material = useMemo(() => {
    return new ShaderMaterial({
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uShift: { value: 0 },
        uHeight: { value: HEIGHT },
        uScale: { value: 1 },
        uTint: { value: new Color('#9db1d9') },
      },
    })
  }, [])

  useFrame(({ clock, size, viewport }) => {
    const uniforms = material.uniforms
    const risen = REDUCED_MOTION ? 0 : clock.elapsedTime * RISE_SPEED
    uniforms.uShift.value = risen + progress.current * SCROLL_TRAVEL
    uniforms.uScale.value = size.height * viewport.dpr
    tintAt(projects, progress.current, uniforms.uTint.value as Color)
  })

  return <points geometry={geometry} material={material} frustumCulled={false} />
}
