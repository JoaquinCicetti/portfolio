import type { PointerEvent } from 'react'
import { HISTORY_SIZE } from '../../../shared/vitals.ts'

const WIDTH = 240
const HEIGHT = 44
const LAST_SLOT = HISTORY_SIZE - 1

interface SparklineProps {
  label: string
  values: number[]
  hovered: number | null
  onHover: (index: number | null) => void
}

function xOf(index: number, count: number) {
  const slot = HISTORY_SIZE - count + index
  return (slot / LAST_SLOT) * WIDTH
}

function yOf(value: number) {
  const clamped = Math.min(1, Math.max(0, value))
  return HEIGHT - 1 - clamped * (HEIGHT - 2)
}

export function Sparkline({ label, values, hovered, onHover }: SparklineProps) {
  const count = values.length
  const points = values.map((value, index) => `${xOf(index, count)},${yOf(value)}`)
  const line = `M${points.join('L')}`
  const area = `${line}L${WIDTH},${HEIGHT}L${xOf(0, count)},${HEIGHT}Z`
  const hasLine = count > 1

  function track(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - box.left) / box.width
    const slot = Math.round(ratio * LAST_SLOT)
    const index = slot - (HISTORY_SIZE - count)
    const isInside = index >= 0 && index < count
    onHover(isInside ? index : null)
  }

  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className="h-11 w-full touch-none"
      onPointerMove={track}
      onPointerLeave={() => onHover(null)}
    >
      <line
        x1="0"
        x2={WIDTH}
        y1={HEIGHT - 0.5}
        y2={HEIGHT - 0.5}
        className="stroke-line"
      />
      {hasLine && <path d={area} className="fill-accent/15" />}
      {hasLine && (
        <path
          d={line}
          fill="none"
          strokeWidth="1.5"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-accent-soft"
        />
      )}
      {hovered !== null && (
        <line
          x1={xOf(hovered, count)}
          x2={xOf(hovered, count)}
          y1="0"
          y2={HEIGHT}
          vectorEffect="non-scaling-stroke"
          className="stroke-ink-muted"
        />
      )}
    </svg>
  )
}
