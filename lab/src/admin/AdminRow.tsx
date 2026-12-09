import type { ProjectView } from '../../shared/types.ts'
import { StatusDot } from '../ui/StatusDot.tsx'
import { Toggle } from '../ui/Toggle.tsx'

interface AdminRowProps {
  project: ProjectView
  busy: boolean
  onToggle: (enabled: boolean) => void
  onDeploy: () => void
}

export function AdminRow({ project, busy, onToggle, onDeploy }: AdminRowProps) {
  const isApp = project.kind === 'app'
  const canDeploy = Boolean(project.coolifyUuid) && !busy
  const deployHint = project.coolifyUuid
    ? 'Redeploy from git'
    : 'No Coolify app linked yet'
  const shortUrl = project.url.replace(/^https?:\/\//, '')

  return (
    <li className="flex flex-wrap items-center gap-4 px-5 py-4">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-xl">{project.name}</span>
          <span className="font-mono text-[11px] text-ink-muted">{project.kind}</span>
        </div>
        <div className="mt-1 flex items-center gap-4">
          <StatusDot status={project.status} />
          <a
            href={project.url}
            target="_blank"
            rel="noreferrer"
            className="truncate font-mono text-[11px] text-ink-muted hover:text-ink"
          >
            {shortUrl}
          </a>
        </div>
      </div>

      {isApp && (
        <button
          disabled={!canDeploy}
          title={deployHint}
          onClick={onDeploy}
          className="rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent disabled:opacity-40"
        >
          Deploy
        </button>
      )}
      <Toggle on={project.enabled} disabled={busy} onChange={onToggle} />
    </li>
  )
}
