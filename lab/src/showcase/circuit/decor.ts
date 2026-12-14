import { Vector3 } from 'three'
import { SPACING } from '../framing.ts'
import { chipY, LEAD } from './layout.ts'
import { net } from './net.ts'
import type { Net } from './net.ts'
import { between, seeded } from './random.ts'

const DECOR_INNER = 3.5
const DECOR_OUTER = 5.8

const DECOR_STEPS = [
  new Vector3(0, -1, 0),
  new Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0),
  new Vector3(-Math.SQRT1_2, -Math.SQRT1_2, 0),
  new Vector3(1, 0, 0),
  new Vector3(-1, 0, 0),
]

function wander(random: () => number, start: Vector3, side: number) {
  const points = [start]
  let cursor = start.clone()
  let previous = -1
  const steps = 3 + Math.floor(random() * 4)
  for (let step = 0; step < steps; step += 1) {
    let choice = Math.floor(random() * DECOR_STEPS.length)
    if (choice === previous) {
      choice = 0
    }
    previous = choice
    const next = cursor
      .clone()
      .addScaledVector(DECOR_STEPS[choice], between(random, 0.3, 0.9))
    const distance = Math.abs(next.x)
    if (distance < DECOR_INNER || distance > DECOR_OUTER) {
      next.x = cursor.x
      next.y = cursor.y - 0.5
    }
    next.x = Math.sign(side) * Math.abs(next.x)
    points.push(next)
    cursor = next
  }
  return points
}

export function decorNets(count: number) {
  const nets: Net[] = []
  const random = seeded(2026)
  const top = LEAD
  const bottom = chipY(count - 1) - LEAD
  for (let y = top; y > bottom; y -= SPACING / 3) {
    ;[1].forEach((side) => {
      const x = side * between(random, DECOR_INNER + 0.2, DECOR_OUTER - 0.4)
      const start = new Vector3(x, y + between(random, -0.4, 0.4), 0)
      nets.push(net(wander(random, start, side), 'decor', 0.12, { endsInVia: true }))
    })
  }
  return nets
}
