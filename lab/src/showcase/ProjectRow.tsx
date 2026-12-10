import type { ProjectView } from '../../shared/types.ts'
import { StatusDot } from '../ui/StatusDot.tsx'

function destinationOf(project: ProjectView) {
  const isOffline = project.status === 'stopped'
  if (isOffline && project.repo) {
    return project.repo
  }
  return project.url
}

export function ProjectRow({ project }: { project: ProjectView }) {
  return (
    <li>
      <a
        href={destinationOf(project)}
        target="_blank"
        rel="noreferrer"
        className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 py-8"
      >
        <h2 className="font-display text-3xl font-light tracking-tight transition-colors group-hover:text-accent-soft">
          {project.name}
          <span className="ml-2 inline-block text-xl text-ink-muted opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100">
            ↗
          </span>
        </h2>
        <span className="self-center font-mono text-xs text-ink-muted">
          {project.created.slice(0, 4)}
        </span>
        <p className="col-span-2 max-w-xl text-ink-muted">{project.blurb}</p>
        <div className="col-span-2 mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusDot status={project.status} />
          {project.tags.map((tag) => (
            <span key={tag} className="font-mono text-[11px] text-ink-muted/70">
              #{tag}
            </span>
          ))}
        </div>
      </a>
    </li>
  )
}
