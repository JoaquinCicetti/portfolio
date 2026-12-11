import { useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Fog, MathUtils, Vector3 } from 'three'
import type { Object3D } from 'three'
import { REDUCED_MOTION, smoothstep } from '../motion.ts'

const FIELD_OF_VIEW_TAN = Math.tan(MathUtils.degToRad(20))
const HELIX_WIDTH = 5.6
const MIN_DISTANCE = 9
const FLIGHT_STIFFNESS = 3
const FOG_NEAR_MARGIN = 1
const FOG_DEPTH = 7
const ORIGIN = new Vector3(0, 0, 0)

interface Props {
  shapes: RefObject<Map<string, Object3D>>
  selectedId: string | null
}

function orbitDistance(aspect: number) {
  const fitsHelix = HELIX_WIDTH / (2 * FIELD_OF_VIEW_TAN * aspect)
  return Math.max(MIN_DISTANCE, fitsHelix)
}

export function CameraRig({ shapes, selectedId }: Props) {
  const entry = useRef(selectedId === null ? 0 : 1)
  const lastSelectedId = useRef(selectedId)
  const orbit = useRef(new Vector3())
  const room = useRef(new Vector3())
  const heading = useRef(new Vector3())
  const gaze = useRef(new Vector3())

  useFrame(({ camera, scene, viewport }, delta) => {
    if (selectedId !== null) {
      lastSelectedId.current = selectedId
    }

    const goal = selectedId === null ? 0 : 1
    const damped = MathUtils.damp(entry.current, goal, FLIGHT_STIFFNESS, delta)
    entry.current = REDUCED_MOTION ? goal : damped
    const flight = smoothstep(entry.current)

    orbit.current.set(0, 0, orbitDistance(viewport.aspect))
    room.current.copy(orbit.current)
    const shape = shapes.current.get(lastSelectedId.current ?? '')
    if (shape) {
      shape.getWorldPosition(room.current)
    }

    heading.current.subVectors(room.current, orbit.current).normalize()
    gaze.current.copy(room.current).add(heading.current)
    gaze.current.lerpVectors(ORIGIN, gaze.current, flight)

    camera.position.lerpVectors(orbit.current, room.current, flight)
    camera.lookAt(gaze.current)

    if (scene.fog instanceof Fog) {
      const distance = camera.position.length()
      scene.fog.near = Math.max(distance - FOG_NEAR_MARGIN, 0.5)
      scene.fog.far = distance + FOG_DEPTH
    }
  })

  return null
}
