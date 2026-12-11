import { useEffect, useState } from 'react'

const HEADER_SETTLES_MS = 1200
const IDLE_TIMEOUT_MS = 1500

function whenIdle(task: () => void) {
  if ('requestIdleCallback' in window) {
    const handle = window.requestIdleCallback(task, { timeout: IDLE_TIMEOUT_MS })
    return () => window.cancelIdleCallback(handle)
  }
  const timer = setTimeout(task, 0)
  return () => clearTimeout(timer)
}

function afterHeaderSettles(task: () => void) {
  let cancelIdle: (() => void) | null = null
  const timer = setTimeout(() => {
    cancelIdle = whenIdle(task)
  }, HEADER_SETTLES_MS)
  return () => {
    clearTimeout(timer)
    cancelIdle?.()
  }
}

export function useSceneStart(startsAtOnce: boolean) {
  const [started, setStarted] = useState(startsAtOnce)

  useEffect(() => {
    if (started) {
      return
    }
    const start = () => setStarted(true)
    const cancel = afterHeaderSettles(start)
    window.addEventListener('scroll', start, { once: true, passive: true })
    return () => {
      cancel()
      window.removeEventListener('scroll', start)
    }
  }, [started])

  return started
}
