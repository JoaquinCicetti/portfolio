import { useEffect, useState } from 'react'
import { TIME_ZONE } from './profile.ts'

const TICK_MS = 15_000

const clock = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: TIME_ZONE,
})

export function LocalTime() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), TICK_MS)
    return () => window.clearInterval(timer)
  }, [])

  return <time dateTime={now.toISOString()}>{clock.format(now)}</time>
}
