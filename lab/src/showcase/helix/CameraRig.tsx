import { useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Fog, MathUtils, PerspectiveCamera, Quaternion, Vector3 } from 'three'
import type { Object3D } from 'three'
import { REDUCED_MOTION } from '../motion.ts'

const BASE_FOV = 40
const FOV_PUSH = 9
const FIELD_OF_VIEW_TAN = Math.tan(MathUtils.degToRad(BASE_FOV / 2))
const HELIX_WIDTH = 5.6
const MIN_DISTANCE = 9
const ENTER_SECONDS = 1.6
const LEAVE_SECONDS = 1.1
const SWING_DISTANCE = 4
const ARRIVAL_DISTANCE = 1.7
const LOOK_LEAD = 1.3
const FOG_NEAR_MARGIN = 1
const FOG_DEPTH = 7
const ORIGIN = new Vector3(0, 0, 0)
const FORWARD = new Vector3(0, 0, 1)

interface Props {
  shapes: RefObject<Map<string, Object3D>>
  selectedId: string | null
}

function orbitDistance(aspect: number) {
  const fitsHelix = HELIX_WIDTH / (2 * FIELD_OF_VIEW_TAN * aspect)
  return Math.max(MIN_DISTANCE, fitsHelix)
}

function easeInOutCubic(value: number) {
  return value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2
}

function moveToward(current: number, goal: number, step: number) {
  if (current < goal) {
    return Math.min(goal, current + step)
  }
  return Math.max(goal, current - step)
}

function bezier(start: Vector3, control: Vector3, end: Vector3, t: number, out: Vector3) {
  const inverse = 1 - t
  out.copy(start).multiplyScalar(inverse * inverse)
  out.addScaledVector(control, 2 * inverse * t)
  out.addScaledVector(end, t * t)
  return out
}

export function CameraRig({ shapes, selectedId }: Props) {
  const entry = useRef(selectedId === null ? 0 : 1)
  const lastSelectedId = useRef(selectedId)
  const orbit = useRef(new Vector3())
  const target = useRef(new Vector3())
  const facing = useRef(new Vector3())
  const swing = useRef(new Vector3())
  const arrival = useRef(new Vector3())
  const gaze = useRef(new Vector3())
  const turn = useRef(new Quaternion())

  useFrame(({ camera, scene, viewport }, delta) => {
    if (selectedId !== null) {
      lastSelectedId.current = selectedId
    }

    const goal = selectedId === null ? 0 : 1
    const seconds = goal === 1 ? ENTER_SECONDS : LEAVE_SECONDS
    const stepped = moveToward(entry.current, goal, delta / seconds)
    entry.current = REDUCED_MOTION ? goal : stepped
    const flight = easeInOutCubic(entry.current)
    const look = easeInOutCubic(Math.min(1, entry.current * LOOK_LEAD))

    orbit.current.set(0, 0, orbitDistance(viewport.aspect))
    target.current.copy(orbit.current)
    facing.current.copy(FORWARD)
    const shape = shapes.current.get(lastSelectedId.current ?? '')
    if (shape) {
      shape.getWorldPosition(target.current)
      shape.getWorldQuaternion(turn.current)
      facing.current.applyQuaternion(turn.current)
    }

    swing.current.copy(target.current).addScaledVector(facing.current, SWING_DISTANCE)
    arrival.current.copy(target.current).addScaledVector(facing.current, ARRIVAL_DISTANCE)
    bezier(orbit.current, swing.current, arrival.current, flight, camera.position)
    gaze.current.lerpVectors(ORIGIN, target.current, look)
    camera.lookAt(gaze.current)

    if (camera instanceof PerspectiveCamera) {
      camera.fov = BASE_FOV - FOV_PUSH * flight
      camera.updateProjectionMatrix()
    }

    if (scene.fog instanceof Fog) {
      const distance = camera.position.length()
      scene.fog.near = Math.max(distance - FOG_NEAR_MARGIN, 0.5)
      scene.fog.far = distance + FOG_DEPTH
    }
  })

  return null
}
