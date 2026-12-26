type EventName = 'open-project' | 'open-source'

/** Hands an event to the tracker. Nothing happens on a page without it. */
export function reportEvent(name: EventName, data: Record<string, string>) {
  window.dispatchEvent(new CustomEvent('analytics', { detail: { name, data } }))
}
