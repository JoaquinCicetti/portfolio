import { useCallback, useEffect, useState } from 'react'

const ROOM_PATH = /^\/p\/([^/]+)\/?$/
const OPENED_HERE = { openedInLab: true }

function decodedOrNull(segment: string) {
  try {
    return decodeURIComponent(segment)
  } catch {
    return null
  }
}

function idFromLocation() {
  const match = ROOM_PATH.exec(location.pathname)
  if (!match) {
    return null
  }
  return decodedOrNull(match[1])
}

let isLeaving = false

export function forgetRoomAddress() {
  history.replaceState(null, '', '/')
  window.dispatchEvent(new PopStateEvent('popstate'))
}

function leaveRoom() {
  if (isLeaving) {
    return
  }
  const cameFromBoard = history.state?.openedInLab === true
  if (cameFromBoard) {
    isLeaving = true
    history.back()
    return
  }
  forgetRoomAddress()
}

export function useSelectedProject() {
  const [selectedId, setSelectedId] = useState(idFromLocation)

  useEffect(() => {
    const browserDefault = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => {
      history.scrollRestoration = browserDefault
    }
  }, [])

  useEffect(() => {
    const syncWithLocation = () => {
      isLeaving = false
      setSelectedId(idFromLocation())
    }
    window.addEventListener('popstate', syncWithLocation)
    return () => window.removeEventListener('popstate', syncWithLocation)
  }, [])

  useEffect(() => {
    if (selectedId === null) {
      return
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.repeat) {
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
