import type { KeyboardEvent } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled])'

export function keepTabInside(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== 'Tab') {
    return
  }
  const stops = event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)
  const first = stops[0]
  const last = stops[stops.length - 1]
  if (!first || !last) {
    return
  }

  const leavesFromStart = event.shiftKey && document.activeElement === first
  const leavesFromEnd = !event.shiftKey && document.activeElement === last
  if (leavesFromStart) {
    event.preventDefault()
    last.focus()
  }
  if (leavesFromEnd) {
    event.preventDefault()
    first.focus()
  }
}
