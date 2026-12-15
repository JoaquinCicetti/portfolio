import { Vector3 } from 'three'
import { BUS_SLOTS, PIN_PITCH, pinTip } from './layout.ts'
import { net } from './net.ts'
import type { Net } from './net.ts'
import { parallelTo, serpentine } from './paths.ts'
import { between, seeded } from './random.ts'

const BUS_MARGIN = 0.2
const SHELF_CHANCE = 0.45
const MEANDER_MIN_RUN = 1.1
const MEANDER_LENGTH = 0.9

type Random = () => number

function diagonalRoute(start: Vector3, end: Vector3, random: Random) {
  const direction = Math.sign(end.x - start.x)
  const across = Math.abs(end.x - start.x)
  const spare = start.y - end.y - across
  const lead = between(random, BUS_MARGIN, Math.max(BUS_MARGIN, spare - BUS_MARGIN))
  const knee = start.y - lead
  return [
    start,
    new Vector3(start.x, knee, 0),
    new Vector3(start.x + direction * across, knee - across, 0),
    end,
  ]
}

function shelfRoute(start: Vector3, end: Vector3, random: Random) {
  const direction = Math.sign(end.x - start.x)
  const drop = between(random, 0.22, 0.95)
  const spare = start.y - end.y - drop * 2
  const lead = between(random, BUS_MARGIN + 0.1, spare - BUS_MARGIN - 0.1)
  const knee = start.y - lead
  const shelf = knee - drop
  return [
    start,
    new Vector3(start.x, knee, 0),
    new Vector3(start.x + direction * drop, shelf, 0),
    new Vector3(end.x - direction * drop, shelf, 0),
    new Vector3(end.x, shelf - drop, 0),
    end,
  ]
}

function longestRun(points: Vector3[]) {
  let longest = 0
  for (let index = 1; index < points.length - 1; index += 1) {
    const length = points[index].distanceTo(points[index + 1])
    const best = points[longest].distanceTo(points[longest + 1])
    if (length > best) {
      longest = index
    }
  }
  return longest
}

function withMeander(points: Vector3[]) {
  const at = longestRun(points)
  const from = points[at]
  const to = points[at + 1]
  const length = from.distanceTo(to)
  if (length < MEANDER_MIN_RUN) {
    return points
  }
  const startShare = (1 - MEANDER_LENGTH / length) / 2
  const meanderStart = from.clone().lerp(to, startShare)
  const meanderEnd = from.clone().lerp(to, 1 - startShare)
  const wiggle = serpentine(meanderStart, meanderEnd, 0.08, 0.22)
  return [...points.slice(0, at + 1), ...wiggle, ...points.slice(at + 1)]
}

export function busNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index < count - 1; index += 1) {
    const random = seeded(index * 97 + 13)
    const fillet = between(random, 0.08, 0.26)
    const start = pinTip(index, 'south', 0)
    const end = pinTip(index + 1, 'north', 0)
    const takesShelf = random() < SHELF_CHANCE
    const centre = takesShelf
      ? shelfRoute(start, end, random)
      : diagonalRoute(start, end, random)
    const meandering = BUS_SLOTS[Math.floor(random() * BUS_SLOTS.length)]
    BUS_SLOTS.forEach((slot) => {
      const lane = parallelTo(centre, slot * PIN_PITCH)
      const points = slot === meandering && slot !== 0 ? withMeander(lane) : lane
      nets.push(net(points, 'bus', fillet, { carriesPulse: slot === 0 }))
    })
  }
  return nets
}
