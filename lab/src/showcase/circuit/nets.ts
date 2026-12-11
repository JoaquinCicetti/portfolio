import { Vector3 } from 'three'
import { BUS_SLOTS, chipY, inwardSide, LEAD, outwardOf, pinTip } from './layout.ts'
import { busNets } from './bus.ts'
import { decorNets } from './decor.ts'
import { escapeNets } from './escapes.ts'
import { skipNets } from './skips.ts'
import { hasSide, packageOf } from './packages.ts'
import { net } from './net.ts'
import type { Net } from './net.ts'

function leadNets(count: number) {
  const last = count - 1
  return BUS_SLOTS.flatMap((slot) => {
    const top = pinTip(0, 'north', slot)
    const bottom = pinTip(last, 'south', slot)
    const leadIn = [new Vector3(top.x, LEAD, 0), top]
    const leadOut = [bottom, new Vector3(bottom.x, chipY(last) - LEAD, 0)]
    return [net(leadIn, 'bus', 0.1), net(leadOut, 'bus', 0.1)]
  })
}

function stubNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index < count; index += 1) {
    const inward = -outwardOf(index)
    const side = inwardSide(index)
    if (!hasSide(packageOf(index), side)) {
      continue
    }
    const straight = pinTip(index, side, 0)
    nets.push(
      net([straight, straight.clone().setX(straight.x + inward * 0.42)], 'stub', 0.05, {
        endsInVia: true,
      }),
    )
    ;[-1, 1].forEach((slot) => {
      const tip = pinTip(index, side, slot)
      const bend = tip.clone().setX(tip.x + inward * 0.18)
      const via = bend.clone().add(new Vector3(inward * 0.2, slot * 0.2, 0))
      nets.push(net([tip, bend, via], 'stub', 0.06, { endsInVia: true }))
    })
  }
  return nets
}

export function buildNets(count: number): Net[] {
  if (count === 0) {
    return []
  }
  const routed = [
    ...busNets(count),
    ...leadNets(count),
    ...skipNets(count),
    ...stubNets(count),
  ]
  return [...routed, ...escapeNets(count, routed), ...decorNets(count)]
}
