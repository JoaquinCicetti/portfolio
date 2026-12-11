import { CurvePath, LineCurve3, QuadraticBezierCurve3, Vector3 } from 'three'

export function filleted(points: Vector3[], radius: number) {
  const path = new CurvePath<Vector3>()
  let cursor = points[0].clone()
  for (let index = 1; index < points.length - 1; index += 1) {
    const corner = points[index]
    const before = points[index - 1]
    const after = points[index + 1]
    const inLength = corner.distanceTo(before)
    const outLength = corner.distanceTo(after)
    const cut = Math.min(radius, inLength / 2, outLength / 2)
    const entry = corner.clone().lerp(before, cut / inLength)
    const exit = corner.clone().lerp(after, cut / outLength)
    path.add(new LineCurve3(cursor, entry))
    path.add(new QuadraticBezierCurve3(entry, corner.clone(), exit))
    cursor = exit
  }
  path.add(new LineCurve3(cursor, points[points.length - 1].clone()))
  return path
}

export function serpentine(
  from: Vector3,
  to: Vector3,
  amplitude: number,
  period: number,
) {
  const length = from.distanceTo(to)
  const along = to.clone().sub(from).normalize()
  const across = new Vector3(-along.y, along.x, 0).multiplyScalar(amplitude)
  const halfPeriod = period / 2
  const steps = Math.floor(length / halfPeriod)
  const margin = (length - steps * halfPeriod) / 2
  const points = [from.clone()]
  for (let step = 0; step <= steps; step += 1) {
    const base = from.clone().addScaledVector(along, margin + step * halfPeriod)
    const sign = step % 2 === 0 ? 1 : -1
    const previousSign = -sign
    if (step > 0) {
      points.push(base.clone().addScaledVector(across, previousSign))
    }
    if (step < steps) {
      points.push(base.clone().addScaledVector(across, sign))
    }
  }
  points.push(to.clone())
  return points
}
