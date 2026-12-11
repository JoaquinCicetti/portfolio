import type { ProjectView } from '../../shared/types.ts'

interface Props {
  projects: ProjectView[]
  focused: number
  onPick: (index: number) => void
}

export function ProgressRail({ projects, focused, onPick }: Props) {
  return (
    <nav
      aria-label="Jump to project"
      className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-end gap-4 sm:flex"
    >
      {projects.map((project, index) => {
        const isFocused = index === focused
        const background = isFocused ? project.color : undefined
        return (
          <button
            key={project.id}
            type="button"
            onClick={() => onPick(index)}
            aria-current={isFocused}
            className="group flex cursor-pointer items-center gap-3"
          >
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {project.name}
            </span>
            <span
              className={`h-px bg-ink-muted/50 transition-all duration-500 ${isFocused ? 'w-10' : 'w-4'}`}
              style={{ background }}
            />
          </button>
        )
      })}
    </nav>
  )
}
