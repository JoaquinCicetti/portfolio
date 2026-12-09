import { useEffect, useState } from 'react'
import { api } from '../api.ts'
import { Dashboard } from './Dashboard.tsx'
import { Login } from './Login.tsx'

export function Admin() {
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)

  useEffect(() => {
    api
      .session()
      .then((session) => setLoggedIn(session.admin))
      .catch(() => setLoggedIn(false))
  }, [])

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header className="mb-10 flex items-baseline justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
            Lab · admin
          </p>
          <h1 className="mt-2 font-display text-4xl font-light">Control room</h1>
        </div>
        <a href="/" className="font-mono text-xs text-ink-muted hover:text-ink">
          ← showcase
        </a>
      </header>

      {loggedIn === true && <Dashboard onLogout={() => setLoggedIn(false)} />}
      {loggedIn === false && <Login onSuccess={() => setLoggedIn(true)} />}
    </main>
  )
}
