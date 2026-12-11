import { useMemo } from 'react'
import { BufferGeometry, Vector3 } from 'three'
import type { PackageSpec } from '../packages.ts'

const INSET = 0.06
const CIRCLE_STEPS = 64
const LIFT = 0.003
const COURTYARD_OPACITY = 0.07

function outline(spec: PackageSpec) {
  const width = spec.halfWidth - INSET
  const height = spec.halfHeight - INSET
  if (spec.kind === 'round') {
    return Array.from({ length: CIRCLE_STEPS + 1 }, (_, step) => {
      const angle = (step / CIRCLE_STEPS) * Math.PI * 2
      return new Vector3(Math.cos(angle) * width, Math.sin(angle) * height, LIFT)
    })
  }
  return [
    new Vector3(-width, -height, LIFT),
    new Vector3(width, -height, LIFT),
    new Vector3(width, height, LIFT),
    new Vector3(-width, height, LIFT),
    new Vector3(-width, -height, LIFT),
  ]
}

export function Silkscreen({ spec, color }: { spec: PackageSpec; color: string }) {
  const geometry = useMemo(
    () => new BufferGeometry().setFromPoints(outline(spec)),
    [spec],
  )
  const isRound = spec.kind === 'round'
  const dotX = -spec.halfWidth + 0.2
  const dotY = spec.halfHeight - 0.2

  return (
    <>
      <line>
        <primitive object={geometry} attach="geometry" />
        <lineBasicMaterial color={color} transparent opacity={0.6} />
      </line>
      <mesh position={[0, 0, LIFT / 2]}>
        {isRound ? (
          <circleGeometry args={[spec.halfWidth - INSET, CIRCLE_STEPS]} />
        ) : (
          <planeGeometry
            args={[(spec.halfWidth - INSET) * 2, (spec.halfHeight - INSET) * 2]}
          />
        )}
        <meshBasicMaterial
          color={color}
          transparent
          opacity={COURTYARD_OPACITY}
          depthWrite={false}
        />
      </mesh>
      {!isRound && (
        <mesh position={[dotX, dotY, LIFT]}>
          <circleGeometry args={[0.04, 16]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      )}
    </>
  )
}
