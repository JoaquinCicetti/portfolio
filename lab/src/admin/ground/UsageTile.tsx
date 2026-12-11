import { useState } from 'react'
import { formatAgo, formatPercent } from './format.ts'
import { LEVEL_COLOR, levelOf } from './level.ts'
import { Meter } from './Meter.tsx'
import { Sparkline } from './Sparkline.tsx'

export interface TilePoint {
  at: number
  value: number
}

interface UsageTileProps {
  label: string
  ratio: number
  detail: string
  /** Shown in place of the percentage, for readings that are not a share. */
  reading?: string
  points?: TilePoint[]
}

export function UsageTile({ label, ratio, detail, reading, points }: UsageTileProps) {
  const [hovered, setHovered] = useState<number | null>(null)
  const hoveredPoint = hovered === null ? undefined : points?.[hovered]
  const latest = points?.at(-1)

  const level = levelOf(ratio)
  const current = reading ?? formatPercent(ratio)
  const shownReading = hoveredPoint ? formatPercent(hoveredPoint.value) : current
  const hoveredAge = hoveredPoint && latest ? formatAgo(hoveredPoint.at, latest.at) : ''
  const shownDetail = hoveredPoint ? hoveredAge : detail

  return (
    <article className="rounded-lg border border-line bg-panel/40 p-5">
      <header className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-ink-muted">
        <span>{label}</span>
        <span className="inline-flex items-center gap-2">
          <span className={`size-1.5 rounded-full ${LEVEL_COLOR[level]}`} />
          {level}
        </span>
      </header>
      <p className="mt-3 font-display text-4xl font-light tabular-nums">{shownReading}</p>
      <p className="mt-1 font-mono text-[11px] text-ink-muted">{shownDetail}</p>
      <div className="mt-4">
        {points && (
          <Sparkline
            label={`${label} over the last 15 minutes`}
            values={points.map((point) => point.value)}
            hovered={hovered}
            onHover={setHovered}
          />
        )}
        {!points && <Meter ratio={ratio} />}
      </div>
    </article>
  )
}
