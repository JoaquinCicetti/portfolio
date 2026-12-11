import { BufferGeometry, Vector3 } from 'three'

const ARC_STEPS = 48
const FULL_TURN = Math.PI * 2

function onSphere(radius: number, latitude: number, longitude: number) {
  const ring = radius * Math.cos(latitude)
  const x = ring * Math.cos(longitude)
  const y = radius * Math.sin(latitude)
  const z = ring * Math.sin(longitude)
  return new Vector3(x, y, z)
}

function arc(pointAt: (share: number) => Vector3) {
  const points: Vector3[] = []
  for (let step = 0; step < ARC_STEPS; step += 1) {
    points.push(pointAt(step / ARC_STEPS))
    points.push(pointAt((step + 1) / ARC_STEPS))
  }
  return points
}

export function pointOnSphere(radius: number, latitude: number, longitude: number) {
  return onSphere(radius, latitude, longitude)
}

export function graticule(radius: number, meridians: number, parallels: number) {
  const points: Vector3[] = []

  for (let index = 0; index < meridians; index += 1) {
    const longitude = (index / meridians) * FULL_TURN
    const meridian = arc((share) => onSphere(radius, (share - 0.5) * Math.PI, longitude))
    points.push(...meridian)
  }

  for (let index = 1; index <= parallels; index += 1) {
    const latitude = (index / (parallels + 1) - 0.5) * Math.PI
    const parallel = arc((share) => onSphere(radius, latitude, share * FULL_TURN))
    points.push(...parallel)
  }

  return new BufferGeometry().setFromPoints(points)
}
