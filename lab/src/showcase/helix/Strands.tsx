import { useLayoutEffect, useMemo, useRef } from 'react'
import { BufferGeometry, CatmullRomCurve3, Object3D, TubeGeometry, Vector3 } from 'three'
import type { InstancedMesh } from 'three'
import { rungCount, strandPoint } from './layout.ts'
import type { Strand } from './layout.ts'

const STRANDS: Strand[] = [0, 1]
const BACKBONE_STEP = 0.25
const TUBE_RADIUS = 0.022
const BEAD_RADIUS = 0.06
const LINE_COLOR = '#4d6cae'
const BEAD_COLOR = '#9db1d9'

function vectorAt(rung: number, strand: Strand) {
  return new Vector3(...strandPoint(rung, strand))
}

function backboneTube(lastRung: number, strand: Strand) {
  const points: Vector3[] = []
  for (let rung = 0; rung <= lastRung; rung += BACKBONE_STEP) {
    points.push(vectorAt(rung, strand))
  }
  const curve = new CatmullRomCurve3(points)
  return new TubeGeometry(curve, points.length * 2, TUBE_RADIUS, 8)
}

function rungSegments(rungs: number) {
  const points: Vector3[] = []
  for (let rung = 0; rung < rungs; rung += 1) {
    points.push(vectorAt(rung, 0))
    points.push(vectorAt(rung, 1))
  }
  return points
}

function beadPositions(rungs: number) {
  const positions: Vector3[] = []
  for (let rung = 0; rung < rungs; rung += 1) {
    positions.push(vectorAt(rung, 0))
    positions.push(vectorAt(rung, 1))
  }
  return positions
}

export function Strands({ projectCount }: { projectCount: number }) {
  const rungs = rungCount(projectCount)
  const beads = useRef<InstancedMesh>(null)

  const backbones = useMemo(() => {
    return STRANDS.map((strand) => backboneTube(rungs - 1, strand))
  }, [rungs])

  const ladder = useMemo(() => {
    const points = rungSegments(rungs)
    return new BufferGeometry().setFromPoints(points)
  }, [rungs])

  const positions = useMemo(() => beadPositions(rungs), [rungs])

  useLayoutEffect(() => {
    const mesh = beads.current
    if (!mesh) {
      return
    }
    const placeholder = new Object3D()
    positions.forEach((position, index) => {
      placeholder.position.copy(position)
      placeholder.updateMatrix()
      mesh.setMatrixAt(index, placeholder.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
  }, [positions])

  return (
    <>
      {backbones.map((tube, strand) => (
        <mesh key={strand} geometry={tube}>
          <meshStandardMaterial
            color={LINE_COLOR}
            emissive={LINE_COLOR}
            emissiveIntensity={0.6}
            roughness={0.4}
          />
        </mesh>
      ))}
      <lineSegments geometry={ladder}>
        <lineBasicMaterial color={LINE_COLOR} transparent opacity={0.3} />
      </lineSegments>
      <instancedMesh
        key={positions.length}
        ref={beads}
        args={[undefined, undefined, positions.length]}
      >
        <sphereGeometry args={[BEAD_RADIUS, 12, 8]} />
        <meshBasicMaterial color={BEAD_COLOR} />
      </instancedMesh>
    </>
  )
}
