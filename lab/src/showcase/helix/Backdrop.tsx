import { useMemo } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, ShaderMaterial } from 'three'
import type { ProjectView } from '../../../shared/types.ts'
import { REDUCED_MOTION } from '../motion.ts'
import { BACKDROP_FRAGMENT, BACKDROP_VERTEX } from './backdropShader.ts'
import { tintAt } from './tint.ts'

const PAPER = '#0e1116'

interface Props {
  projects: ProjectView[]
  progress: RefObject<number>
}

export function Backdrop({ projects, progress }: Props) {
  const material = useMemo(() => {
    return new ShaderMaterial({
      vertexShader: BACKDROP_VERTEX,
      fragmentShader: BACKDROP_FRAGMENT,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uAspect: { value: 1 },
        uTint: { value: new Color(PAPER) },
        uPaper: { value: new Color(PAPER) },
      },
    })
  }, [])

  useFrame(({ clock, viewport }) => {
    const uniforms = material.uniforms
    uniforms.uTime.value = REDUCED_MOTION ? 0 : clock.elapsedTime
    uniforms.uScroll.value = progress.current
    uniforms.uAspect.value = viewport.aspect
    tintAt(projects, progress.current, uniforms.uTint.value as Color)
  })

  return (
    <mesh frustumCulled={false} renderOrder={-10} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
