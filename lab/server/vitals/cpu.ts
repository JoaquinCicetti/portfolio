import { cpus } from 'node:os'

export interface CpuTimes {
  busy: number
  total: number
}

export function readCpuTimes(): CpuTimes {
  let busy = 0
  let total = 0
  for (const cpu of cpus()) {
    const { user, nice, sys, irq, idle } = cpu.times
    const active = user + nice + sys + irq
    busy += active
    total += active + idle
  }
  return { busy, total }
}

export function cpuUsageBetween(before: CpuTimes, after: CpuTimes): number {
  const total = after.total - before.total
  if (total <= 0) {
    return 0
  }
  const busy = after.busy - before.busy
  return busy / total
}
