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
