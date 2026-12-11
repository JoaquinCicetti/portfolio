import { Vector3 } from 'three'
import { pinTip } from './layout.ts'
import { net } from './net.ts'
import type { Net } from './net.ts'
import { packageOf } from './packages.ts'
import type { Side } from './packages.ts'
import { between, seeded } from './random.ts'

const NORMAL: Record<Side, Vector3> = {
  north: new Vector3(0, 1, 0),
  south: new Vector3(0, -1, 0),
  east: new Vector3(1, 0, 0),
  west: new Vector3(-1, 0, 0),
}

const ALONG: Record<Side, Vector3> = {
  north: new Vector3(1, 0, 0),
  south: new Vector3(1, 0, 0),
  east: new Vector3(0, 1, 0),
  west: new Vector3(0, 1, 0),
}

function keyOf(point: Vector3) {
  return `${point.x.toFixed(3)},${point.y.toFixed(3)}`
}

function slotsOf(legs: number) {
  const middle = (legs - 1) / 2
  return Array.from({ length: legs }, (_, index) => index - middle)
}

function usedPins(nets: Net[]) {
  const used = new Set<string>()
  nets.forEach((trace) => {
    used.add(keyOf(trace.points[0]))
    used.add(keyOf(trace.points[trace.points.length - 1]))
  })
  return used
}

function escape(tip: Vector3, side: Side, slot: number, out: number, fan: number): Net {
  const normal = NORMAL[side]
  const away = ALONG[side].clone().multiplyScalar(Math.sign(slot))
  const knee = tip.clone().addScaledVector(normal, out)
  const end = knee.clone().addScaledVector(normal, fan).addScaledVector(away, fan)
  const points = slot === 0 ? [tip, end] : [tip, knee, end]
  return net(points, 'stub', 0.05, { endsInVia: true })
}

export function escapeNets(count: number, routed: Net[]) {
  const used = usedPins(routed)
  const nets: Net[] = []
  for (let index = 0; index < count; index += 1) {
    const spec = packageOf(index)
    const random = seeded(index * 31 + 7)
    spec.sides.forEach((side) => {
      const out = between(random, 0.1, 0.22)
      const fan = between(random, 0.2, 0.34)
      slotsOf(spec.legsPerSide).forEach((slot) => {
        const tip = pinTip(index, side, slot)
        if (!used.has(keyOf(tip))) {
          nets.push(escape(tip, side, slot, out, fan))
        }
      })
    })
  }
  return nets
}
