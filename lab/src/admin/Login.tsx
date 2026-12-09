import { useState, type FormEvent } from 'react'
import { api } from '../api.ts'

export function Login({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.login(password)
      onSuccess()
    } catch (failure) {
      setError((failure as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="max-w-sm space-y-3" onSubmit={submit}>
      <input
        type="password"
        autoFocus
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        placeholder="Password"
        className="w-full rounded-md border border-line bg-panel px-4 py-3 outline-none focus:border-accent"
      />
      <button
        disabled={busy || !password}
        className="rounded-md bg-accent px-5 py-2.5 text-sm font-medium disabled:opacity-40"
      >
        {busy ? 'Checking…' : 'Enter'}
      </button>
      {error && <p className="text-sm text-warn">{error}</p>}
    </form>
  )
}
