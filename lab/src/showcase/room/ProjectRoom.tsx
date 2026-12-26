import { useEffect, useRef } from 'react'
import type { ProjectView } from '../../../shared/types.ts'
import { reportEvent } from '../../analytics/reportEvent.ts'
import { StatusDot } from '../../ui/StatusDot.tsx'
import { Chips } from '../Chips.tsx'
import { destinationOf, tagged } from '../destination.ts'
import { keepTabInside } from './focusTrap.ts'
import { RoomSection } from './RoomSection.tsx'
import { sourceLinksOf } from './sourceLinks.ts'

interface Props {
  project: ProjectView
  open: boolean
  onClose: () => void
}

const LINK_CLASS =
  'border-b border-current pb-1 font-mono text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-70'

function wallOf(color: string) {
  const tint = `color-mix(in srgb, ${color} 12%, var(--color-paper))`
  return `color-mix(in srgb, ${tint} 80%, transparent)`
}

export function ProjectRoom({ project, open, onClose }: Props) {
  const room = useRef<HTMLDivElement>(null)
  const backButton = useRef<HTMLButtonElement>(null)
  const { color } = project
  const year = project.created.slice(0, 4)

  useEffect(() => {
    if (open) {
      room.current?.scrollTo({ top: 0 })
      backButton.current?.focus({ preventScroll: true })
    }
  }, [open, project.id])

  return (
    <div
      ref={room}
      role="dialog"
      aria-modal="true"
      aria-label={project.name}
      aria-hidden={!open}
      inert={!open}
      onKeyDown={keepTabInside}
      className={`room fixed inset-0 z-20 overflow-y-auto ${open ? 'room-open' : ''}`}
      style={{ background: wallOf(color) }}
    >
      <button
        ref={backButton}
        type="button"
        onClick={onClose}
        className="absolute left-6 top-6 cursor-pointer font-mono text-xs uppercase tracking-[0.2em] text-ink-muted transition-colors hover:text-ink"
      >
        ← Back out
      </button>

      <div className="mx-auto grid min-h-full max-w-6xl content-center gap-x-20 gap-y-12 px-6 py-24 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <div className="flex items-center gap-5">
            <p className="font-script text-4xl" style={{ color }}>
              {year}
            </p>
            <StatusDot status={project.status} />
          </div>
          <h2 className="mt-2 font-display text-6xl leading-none sm:text-8xl">
            {project.name}
          </h2>
          <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink">
            {project.story}
          </p>
          <div className="mt-10 flex flex-wrap gap-8" style={{ color }}>
            <a
              href={destinationOf(project)}
              onClick={() => reportEvent('open-project', { project: project.id })}
              target="_blank"
              rel="noreferrer"
              className={LINK_CLASS}
            >
              {project.urlLabel ?? 'Open site'} ↗
            </a>
            {sourceLinksOf(project).map((source) => (
              <a
                key={source.url}
                href={tagged(source.url)}
                onClick={() =>
                  reportEvent('open-source', {
                    project: project.id,
                    source: source.label,
                  })
                }
                target="_blank"
                rel="noreferrer"
                className={LINK_CLASS}
              >
                {source.label} ↗
              </a>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-center gap-10">
          <RoomSection title="What makes it tick">
            <ul className="space-y-3">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-3 leading-relaxed text-ink">
                  <span
                    className="mt-2.5 h-px w-4 shrink-0"
                    style={{ background: color }}
                  />
                  {highlight}
                </li>
              ))}
            </ul>
          </RoomSection>
          <RoomSection title="Built with">
            <Chips items={project.stack} color={color} />
          </RoomSection>
        </div>
      </div>
    </div>
  )
}
