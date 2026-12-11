import { Vector3 } from 'three'
import { PIN_PITCH, pinTip } from './layout.ts'
import { net } from './net.ts'
import type { Net, Part, PartKind } from './net.ts'
import { packageOf, slotReach } from './packages.ts'
import { between, seeded } from './random.ts'

const CHAMFER = 0.22
const MAX_REACH = 2
const PART_STAGGER = 0.3
const PART_KINDS: PartKind[] = ['resistor', 'capacitor', 'inductor', 'resistor']

type Style = 'cross' | 'step'

interface Link {
  index: number
  style: Style
  middle: number
  step: number
  turnShare: number
  part: PartKind | null
  fillet: number
}

function planLink(index: number, top: number, bottom: number): Link {
  const random = seeded(index * 97 + 13)
  const style: Style = random() < 0.5 ? 'cross' : 'step'
  return {
    index,
    style,
    middle: (top + bottom) / 2 + between(random, -0.3, 0.3),
    step: between(random, 0.35, 0.7),
    turnShare: between(random, 0.35, 0.6),
    part: random() < 0.6 ? PART_KINDS[Math.floor(random() * PART_KINDS.length)] : null,
    fillet: between(random, 0.06, 0.3),
  }
}

function partOn(link: Link, from: Vector3, to: Vector3, slot: number): Part | undefined {
  if (link.part === null) {
    return undefined
  }
  const share = 0.5 + (slot * PART_STAGGER) / Math.max(from.distanceTo(to), 1)
  const at = from.clone().lerp(to, share)
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  return { kind: link.part, at, angle }
}

function lanePoints(link: Link, slot: number) {
  const start = pinTip(link.index, 'south', slot)
  const end = pinTip(link.index + 1, 'north', slot)
  const direction = Math.sign(end.x - start.x)
  const lift = slot * PIN_PITCH * direction
  const upper = link.middle + lift + (link.style === 'step' ? link.step / 2 : 0)
  const lower = upper - (link.style === 'step' ? link.step : 0)
  const first = new Vector3(start.x + direction * CHAMFER, upper, 0)
  const last = new Vector3(end.x - direction * CHAMFER, lower, 0)
  const opening = [start, new Vector3(start.x, upper + CHAMFER, 0)]
  const closing = [new Vector3(end.x, lower - CHAMFER, 0), end]
  if (link.style === 'cross') {
    const part = partOn(link, first, last, slot)
    return { points: [...opening, first, last, ...closing], part }
  }
  const turnX = first.x + (last.x - first.x) * link.turnShare + direction * lift
  const turnTop = new Vector3(turnX, upper, 0)
  const turnBottom = new Vector3(turnX + direction * link.step, lower, 0)
  const part = partOn(link, first, turnTop, slot)
  return { points: [...opening, first, turnTop, turnBottom, last, ...closing], part }
}

function lanesBetween(index: number) {
  const reach = Math.min(
    MAX_REACH,
    slotReach(packageOf(index)),
    slotReach(packageOf(index + 1)),
  )
  return Array.from({ length: reach * 2 + 1 }, (_, lane) => lane - reach)
}

export function busNets(count: number) {
  const nets: Net[] = []
  for (let index = 0; index < count - 1; index += 1) {
    const top = pinTip(index, 'south', 0).y
    const bottom = pinTip(index + 1, 'north', 0).y
    const link = planLink(index, top, bottom)
    lanesBetween(index).forEach((slot) => {
      const { points, part } = lanePoints(link, slot)
      nets.push(net(points, 'bus', link.fillet, { carriesPulse: slot === 0, part }))
    })
  }
  return nets
}
