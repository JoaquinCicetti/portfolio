import type { ReactNode } from 'react'

export function RoomSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
        {title}
      </h3>
      {children}
    </section>
  )
}
