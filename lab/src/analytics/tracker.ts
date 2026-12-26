// Built as /analytics.js and loaded by every site in websites.json (ADR-0025).
import { ANALYTICS_ORIGIN } from '../../shared/analytics.ts'
import websites from '../../shared/websites.json'

/** Single-page apps set the title just after the address. */
const TITLE_DELAY_MS = 300

type EventData = Record<string, string | number | boolean>

interface TrackedEvent {
  name: string
  data?: EventData
}

function websiteOf(host: string) {
  const ids: Partial<Record<string, string>> = websites
  return ids[host]
}

function isTrackedEvent(value: unknown): value is TrackedEvent {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string'
  )
}

function visitTokenIn(answer: unknown) {
  const hasToken = typeof answer === 'object' && answer !== null && 'cache' in answer
  return hasToken && typeof answer.cache === 'string' ? answer.cache : undefined
}

/** Moving inside a page is not a visit, so the hash is left out. */
function pageAddress() {
  return location.href.split('#')[0]
}

function onAddressChange(listener: () => void) {
  const { pushState, replaceState } = history
  history.pushState = (...change) => {
    pushState.apply(history, change)
    listener()
  }
  history.replaceState = (...change) => {
    replaceState.apply(history, change)
    listener()
  }
  window.addEventListener('popstate', listener)
}

function startTracking(website: string) {
  let url = pageAddress()
  let referrer = document.referrer
  let visitToken: string | undefined

  const send = async (event?: TrackedEvent) => {
    const payload = {
      website,
      hostname: location.hostname,
      url,
      referrer,
      title: document.title,
      language: navigator.language,
      screen: `${screen.width}x${screen.height}`,
      name: event?.name,
      data: event?.data,
    }
    try {
      const response = await fetch(`${ANALYTICS_ORIGIN}/api/send`, {
        method: 'POST',
        keepalive: true,
        credentials: 'omit',
        headers: {
          'Content-Type': 'application/json',
          ...(visitToken && { 'x-umami-cache': visitToken }),
        },
        body: JSON.stringify({ type: 'event', payload }),
      })
      visitToken = visitTokenIn(await response.json())
    } catch {
      // A visit that cannot be counted must never disturb the page.
    }
  }

  onAddressChange(() => {
    const next = pageAddress()
    if (next === url) {
      return
    }
    referrer = url
    url = next
    setTimeout(send, TITLE_DELAY_MS)
  })

  window.addEventListener('analytics', (event) => {
    if (event instanceof CustomEvent && isTrackedEvent(event.detail)) {
      void send(event.detail)
    }
  })

  void send()
}

const website = websiteOf(location.hostname)
if (website) {
  startTracking(website)
}
