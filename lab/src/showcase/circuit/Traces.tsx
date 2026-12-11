import { useMemo } from 'react'
import { TubeGeometry } from 'three'
import type { Net, NetKind } from './net.ts'
import { filleted } from './paths.ts'

const TRACE_COLOR = '#4d6cae'
const VIA_COLOR = '#c9a45c'

const LOOK: Record<NetKind, { radius: number; opacity: number }> = {
  bus: { radius: 0.022, opacity: 1 },
  skip: { radius: 0.017, opacity: 0.9 },
  stub: { radius: 0.016, opacity: 0.8 },
  decor: { radius: 0.01, opacity: 0.18 },
}

function tubeOf(trace: Net) {
  const path = filleted(trace.points, trace.radius)
  const segments = Math.max(8, Math.round(path.getLength() * 30))
  return new TubeGeometry(path, segments, LOOK[trace.kind].radius, 6)
}

function viasOf(trace: Net) {
  const vias = []
  if (trace.startsInVia) {
    vias.push(trace.points[0])
  }
  if (trace.endsInVia) {
    vias.push(trace.points[trace.points.length - 1])
  }
  return vias
}

export function Traces({ nets }: { nets: Net[] }) {
  const tubes = useMemo(
    () => nets.map((trace) => ({ trace, tube: tubeOf(trace) })),
    [nets],
  )
  const vias = useMemo(() => nets.flatMap(viasOf), [nets])

  return (
    <>
      {tubes.map(({ trace, tube }) => (
        <mesh key={tube.uuid} geometry={tube}>
          <meshStandardMaterial
            color={TRACE_COLOR}
            emissive={TRACE_COLOR}
            emissiveIntensity={0.6}
            roughness={0.4}
            transparent={LOOK[trace.kind].opacity < 1}
            opacity={LOOK[trace.kind].opacity}
          />
        </mesh>
      ))}
      {vias.map((via) => (
        <mesh key={via.toArray().join()} position={via}>
          <torusGeometry args={[0.05, 0.018, 8, 20]} />
          <meshStandardMaterial
            color={VIA_COLOR}
            emissive={VIA_COLOR}
            emissiveIntensity={0.35}
          />
        </mesh>
      ))}
    </>
  )
}
