import { useEffect, useState } from 'react'
import { forgetRoomAddress } from './useSelectedProject.ts'

export function isRoomAddress() {
  return location.pathname.startsWith('/p/')
}

export function useDeadRoomAddress(isDead: boolean) {
  const [wasDead, setWasDead] = useState(false)

  useEffect(() => {
    if (isDead) {
      forgetRoomAddress()
      setWasDead(true)
    }
  }, [isDead])

  return { wasDead, dismiss: () => setWasDead(false) }
}
