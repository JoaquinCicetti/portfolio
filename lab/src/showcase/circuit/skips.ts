import { Vector3 } from 'three'
import {
  chipX,
  chipY,
  outwardOf,
  outwardSide,
  PIN_PITCH,
  pinTip,
  SIDE,
} from './layout.ts'
import { net } from './net.ts'
import type { Net, Part } from './net.ts'
import { hasSide, packageOf } from './packages.ts'

const WIDEST_REACH = 1.27
const CLEARANCE = 0.35
const LANE_GAP = 0.32
const VIA_GAP = 0.3
const CHAMFER = 0.18

function anchor(index: number, slot: number) {
  const side = outwardSide(index)
  const spec = packageOf(index)
  if (hasSide(spec, side)) {
    return { point: pinTip(index, side, slot), isVia: false }
  }
  const x = chipX(index) + outwardOf(index) * (spec.halfWidth + spec.legLength + VIA_GAP)
  const y = chipY(index) + slot * PIN_PITCH
  return { point: new Vector3(x, y, 0), isVia: true }
}

function partOn(top: Vector3, bottom: Vector3, lane: number): Part {
  const at = top.clone().lerp(bottom, 0.35 + lane * 0.1)
  return { kind: lane === 0 ? 'diode' : 'capacitor', at, angle: Math.PI / 2 }
}

function skipLane(index: number, lane: number, carriesPart: boolean): Net {
  const outward = outwardOf(index)
  const start = anchor(index, -2 + lane)
  const end = anchor(index + 2, 2 - lane)
  const outerX = outward * (SIDE + WIDEST_REACH + CLEARANCE + lane * LANE_GAP)
  const top = new Vector3(outerX, start.point.y - CHAMFER, 0)
  const bottom = new Vector3(outerX, end.point.y + CHAMFER, 0)
  const points = [
    start.point,
    new Vector3(outerX - outward * CHAMFER, start.point.y, 0),
    top,
    bottom,
    new Vector3(outerX - outward * CHAMFER, end.point.y, 0),
    end.point,
  ]
  return net(points, 'skip', 0.08, {
    carriesPulse: lane === 0,
    startsInVia: start.isVia,
    endsInVia: end.isVia,
    part: carriesPart ? partOn(top, bottom, lane) : undefined,
  })
}

export function skipNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index + 2 < count; index += 1) {
    const carriesPart = index % 2 === 0
    nets.push(skipLane(index, 0, carriesPart))
    nets.push(skipLane(index, 1, carriesPart))
  }
  return nets
}
