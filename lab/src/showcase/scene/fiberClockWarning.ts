import { setConsoleFunction } from 'three'

type ConsoleMethod = 'log' | 'warn' | 'error'

const CLOCK_DEPRECATION = 'THREE.Clock: This module has been deprecated'

function printUnlessClockDeprecation(
  method: ConsoleMethod,
  message: string,
  ...details: unknown[]
) {
  if (message.startsWith(CLOCK_DEPRECATION)) {
    return
  }
  console[method](message, ...details)
}

export function silenceFiberClockWarning() {
  setConsoleFunction(printUnlessClockDeprecation)
}
