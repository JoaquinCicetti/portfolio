import type { ProjectStatus } from '../../shared/types.ts'

const LOOK: Record<ProjectStatus, { color: string; label: string }> = {
  running: { color: 'bg-ok', label: 'live' },
  deploying: { color: 'bg-warn', label: 'deploying' },
  degraded: { color: 'bg-warn', label: 'degraded' },
  stopped: { color: 'bg-off', label: 'offline' },
  external: { color: 'bg-accent-soft', label: 'external' },
  unknown: { color: 'bg-off', label: '—' },
}

export function StatusDot({ status }: { status: ProjectStatus }) {
  const { color, label } = LOOK[status]
  const isLive = status === 'running' || status === 'deploying'
  const dotClass = `size-1.5 rounded-full ${color} ${isLive ? 'breathe' : ''}`

  return (
    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted">
      <span className={dotClass} />
      {label}
    </span>
  )
}
