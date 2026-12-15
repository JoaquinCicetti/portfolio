import { Vector3 } from 'three'
import { outwardOf, outwardSide, pinTip, SIDE } from './layout.ts'
import { net } from './net.ts'
import type { Net } from './net.ts'
import { hasSide, packageOf } from './packages.ts'
import { serpentine } from './paths.ts'
import { between, seeded } from './random.ts'

const SKIP_CLEARANCE = 0.35
const WIDEST_REACH = 1.27
const SKIP_LANE_GAP = 0.32
const SKIP_JOG = 0.46
const KNEE_SHIFT = Math.SQRT2 - 1

type Random = () => number

function skipLane(index: number, lane: number, meanders: boolean, random: Random): Net {
  const outward = outwardOf(index)
  const side = outwardSide(index)
  const start = pinTip(index, side, -2 + lane)
  const end = pinTip(index + 2, side, 2 - lane)
  const reach = SIDE + WIDEST_REACH + SKIP_CLEARANCE + lane * SKIP_LANE_GAP
  const outerX = outward * reach
  const innerX = outerX - outward * SKIP_JOG
  const chamfer = 0.18
  const kneeShift = lane * SKIP_LANE_GAP * KNEE_SHIFT
  const jogIn = start.y - between(random, 1.3, 2.3) + kneeShift
  const jogOut = end.y + between(random, 1.3, 2.3) - kneeShift
  const inTop = new Vector3(innerX, jogIn - SKIP_JOG, 0)
  const inBottom = new Vector3(innerX, jogOut + SKIP_JOG, 0)
  const run = meanders ? meanderBetween(inTop, inBottom) : [inTop, inBottom]
  const points = [
    start,
    new Vector3(outerX - outward * chamfer, start.y, 0),
    new Vector3(outerX, start.y - chamfer, 0),
    new Vector3(outerX, jogIn, 0),
    ...run,
    new Vector3(outerX, jogOut, 0),
    new Vector3(outerX, end.y + chamfer, 0),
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

export function skipNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index + 2 < count; index += 1) {
    const from = packageOf(index)
    const to = packageOf(index + 2)
    const canSkip =
      hasSide(from, outwardSide(index)) && hasSide(to, outwardSide(index + 2))
    if (!canSkip) {
      continue
    }
    const jogs = seeded(index * 53 + 29)
    const mirrored = seeded(index * 53 + 29)
    nets.push(skipLane(index, 0, false, jogs))
    nets.push(skipLane(index, 1, index % 2 === 0, mirrored))
  }
  return nets
}
