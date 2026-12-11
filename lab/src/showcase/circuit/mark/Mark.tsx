import { useMemo } from 'react'
import type { ProjectView } from '../../../../shared/types.ts'
import { bodyThickness } from '../package/Body.tsx'
import { packageOf } from '../packages.ts'
import { logoOf } from './logos.ts'
import { logoTexture } from './texture.ts'

const COVERAGE = 0.62
const LIFT = 0.004

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function Mark({ project, index }: { project: ProjectView; index: number }) {
  const spec = packageOf(index)
  const size = Math.min(spec.halfWidth, spec.halfHeight) * 2 * COVERAGE
  const texture = useMemo(() => {
    const svg = logoOf(project.id, project.color)
    return logoTexture(project.id, svg, initialsOf(project.name), project.color)
  }, [project])

  return (
    <mesh position={[0, 0, bodyThickness(spec) + LIFT]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={texture}
        transparent
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  )
}
