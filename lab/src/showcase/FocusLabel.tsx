import type { RefObject } from 'react'
import type { ProjectView } from '../../shared/types.ts'
import { StatusDot } from '../ui/StatusDot.tsx'
import { Chips } from './Chips.tsx'

interface Props {
  project: ProjectView
  position: number
  total: number
  onEnter: (id: string) => void
  enterButton: RefObject<HTMLButtonElement | null>
}

function twoDigits(value: number) {
  return String(value).padStart(2, '0')
}

export function FocusLabel({ project, position, total, onEnter, enterButton }: Props) {
  const { color } = project
  const year = project.created.slice(0, 4)

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-paper via-paper/85 to-transparent p-6 pt-28 sm:inset-y-0 sm:right-auto sm:flex sm:w-1/2 sm:items-center sm:bg-none sm:p-14">
      <div key={project.id} className="rise max-w-md">
        <div className="flex items-center gap-4">
          <p className="font-mono text-xs tracking-[0.2em] text-ink-muted">
            {twoDigits(position)} / {twoDigits(total)}
          </p>
          <StatusDot status={project.status} />
        </div>
        <h2 className="mt-4 font-display text-5xl leading-none sm:text-7xl">
          {project.name}
        </h2>
        <p className="mt-2 font-script text-3xl" style={{ color }}>
          {year}
        </p>
        <p className="mt-4 hidden leading-relaxed text-ink-muted sm:block">
          {project.blurb}
        </p>
        <div className="mt-5">
          <Chips items={project.tags} color={color} />
        </div>
        <button
          ref={enterButton}
          type="button"
          onClick={() => onEnter(project.id)}
          className="pointer-events-auto mt-7 cursor-pointer border-b pb-1 font-mono text-xs uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
          style={{ color, borderColor: color }}
        >
          Step inside →
        </button>
      </div>
    </div>
  )
}
