import { useCallback, useEffect, useState } from 'react'

const ROOM_PATH = /^\/p\/([^/]+)\/?$/
const OPENED_HERE = { openedInLab: true }

function idFromLocation() {
  const match = ROOM_PATH.exec(location.pathname)
  if (!match) {
    return null
  }
  return decodeURIComponent(match[1])
}

function leaveRoom() {
  const cameFromHelix = history.state?.openedInLab === true
  if (cameFromHelix) {
    history.back()
    return
  }
  history.replaceState(null, '', '/')
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function useSelectedProject() {
  const [selectedId, setSelectedId] = useState(idFromLocation)

  useEffect(() => {
    const syncWithLocation = () => setSelectedId(idFromLocation())
    window.addEventListener('popstate', syncWithLocation)
    return () => window.removeEventListener('popstate', syncWithLocation)
  }, [])

  useEffect(() => {
    if (selectedId === null) {
      return
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        leaveRoom()
      }
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedId])

  const select = useCallback((id: string) => {
    const path = `/p/${encodeURIComponent(id)}`
    history.pushState(OPENED_HERE, '', path)
    setSelectedId(id)
  }, [])

  return { selectedId, select, close: leaveRoom }
}
