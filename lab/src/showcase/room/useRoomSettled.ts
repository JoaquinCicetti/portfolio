import { useEffect, useState } from 'react'

const ROOM_COVERS_SCENE_MS = 2000

export function useRoomSettled(isInside: boolean) {
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    if (!isInside) {
      return
    }
    const timer = setTimeout(() => setSettled(true), ROOM_COVERS_SCENE_MS)
    return () => {
      clearTimeout(timer)
      setSettled(false)
    }
  }, [isInside])

  return settled
}
