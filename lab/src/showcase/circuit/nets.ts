import { Vector3 } from 'three'
import {
  BUS_SLOTS,
  chipY,
  inwardSide,
  LEAD,
  outwardOf,
  outwardSide,
  PIN_PITCH,
  pinTip,
  SIDE,
} from './layout.ts'
import { between, seeded } from './random.ts'
import { decorNets } from './decor.ts'
import { escapeNets } from './escapes.ts'
import { hasSide, packageOf } from './packages.ts'
import { net } from './net.ts'
import type { Net } from './net.ts'
import { serpentine } from './paths.ts'

const SKIP_CLEARANCE = 0.35
const WIDEST_REACH = 1.27
const SKIP_LANE_GAP = 0.32

function busLane(index: number, slot: number, middleShift: number, fillet: number): Net {
  const start = pinTip(index, 'south', slot)
  const end = pinTip(index + 1, 'north', slot)
  const direction = Math.sign(end.x - start.x)
  const middle = (start.y + end.y) / 2 + middleShift
  const offset = slot * PIN_PITCH
  const level = middle + offset * direction
  const chamfer = 0.22
  const points = [
    start,
    new Vector3(start.x, level + chamfer, 0),
    new Vector3(start.x + direction * chamfer, level, 0),
    new Vector3(end.x - direction * chamfer, level, 0),
    new Vector3(end.x, level - chamfer, 0),
    end,
  ]
  return net(points, 'bus', fillet, { carriesPulse: slot === 0 })
}

function busNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index < count - 1; index += 1) {
    const random = seeded(index * 97 + 13)
    const fillet = between(random, 0.06, 0.3)
    const middleShift = between(random, -0.2, 0.2)
    BUS_SLOTS.forEach((slot) => nets.push(busLane(index, slot, middleShift, fillet)))
  }
  return nets
}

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

function skipLane(index: number, lane: number, meanders: boolean): Net {
  const outward = outwardOf(index)
  const side = outwardSide(index)
  const start = pinTip(index, side, -2 + lane)
  const end = pinTip(index + 2, side, 2 - lane)
  const reach = SIDE + WIDEST_REACH + SKIP_CLEARANCE + lane * SKIP_LANE_GAP
  const outerX = outward * reach
  const chamfer = 0.18
  const top = new Vector3(outerX, start.y - chamfer, 0)
  const bottom = new Vector3(outerX, end.y + chamfer, 0)
  const run = meanders ? meanderBetween(top, bottom) : [top, bottom]
  const points = [
    start,
    new Vector3(outerX - outward * chamfer, start.y, 0),
    ...run,
    new Vector3(outerX - outward * chamfer, end.y, 0),
    end,
  ]
  return net(points, 'skip', 0.08, { carriesPulse: lane === 0 })
}

function meanderBetween(top: Vector3, bottom: Vector3) {
  const length = top.distanceTo(bottom)
  const meanderStart = top.clone().lerp(bottom, 0.3)
  const meanderEnd = top.clone().lerp(bottom, 0.3 + 1.2 / length)
  const wiggle = serpentine(meanderStart, meanderEnd, 0.09, 0.24)
  return [top, ...wiggle, bottom]
}

function skipNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index + 2 < count; index += 1) {
    const from = packageOf(index)
    const to = packageOf(index + 2)
    const canSkip =
      hasSide(from, outwardSide(index)) && hasSide(to, outwardSide(index + 2))
    if (!canSkip) {
      continue
    }
    nets.push(skipLane(index, 0, false))
    nets.push(skipLane(index, 1, index % 2 === 0))
  }
  return nets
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
