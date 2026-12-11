import { useState } from 'react'
import { api } from '../api.ts'
import { Dashboard } from './Dashboard.tsx'
import { GroundControl } from './ground/GroundControl.tsx'

type View = 'ground' | 'projects'

const VIEWS: { id: View; label: string }[] = [
  { id: 'ground', label: 'Ground control' },
  { id: 'projects', label: 'Projects' },
]

export function Console({ onLogout }: { onLogout: () => void }) {
  const [view, setView] = useState<View>('ground')

  async function logout() {
    await api.logout().catch(() => undefined)
    onLogout()
  }

  return (
    <>
      <nav className="mb-8 flex items-center gap-6 border-b border-line font-mono text-xs">
        {VIEWS.map(({ id, label }) => {
          const isCurrent = id === view
          const look = isCurrent
            ? 'border-accent-soft text-ink'
            : 'border-transparent text-ink-muted hover:text-ink'
          return (
            <button
              key={id}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={() => setView(id)}
              className={`-mb-px border-b pb-3 uppercase tracking-[0.15em] ${look}`}
            >
              {label}
            </button>
          )
        })}
        <button onClick={logout} className="ml-auto pb-3 text-ink-muted hover:text-ink">
          log out
        </button>
      </nav>

      {view === 'ground' && <GroundControl onUnauthorized={onLogout} />}
      {view === 'projects' && <Dashboard onLogout={onLogout} />}
    </>
  )
}
