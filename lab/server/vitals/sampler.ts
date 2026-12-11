import { arch, cpus, loadavg, uptime } from 'node:os'
import { HISTORY_SIZE, SAMPLE_MS } from '../../shared/vitals.ts'
import type { InstanceVitals, VitalsSample } from '../../shared/vitals.ts'
import { cpuUsageBetween, readCpuTimes } from './cpu.ts'
import { readDisk } from './disk.ts'
import { readMemory } from './memory.ts'

const DISK_PATH = process.env.DATA_DIR ?? '/'

export function createVitalsSampler() {
  const history: VitalsSample[] = []
  let previousTimes = readCpuTimes()
  let cpu = 0

  async function sample() {
    const currentTimes = readCpuTimes()
    cpu = cpuUsageBetween(previousTimes, currentTimes)
    previousTimes = currentTimes

    const memory = await readMemory()
    const memoryShare = memory.usedBytes / memory.totalBytes
    history.push({ at: Date.now(), cpu, memory: memoryShare })
    if (history.length > HISTORY_SIZE) {
      history.shift()
    }
  }

  function sampleSafely() {
    sample().catch((error) => console.error('[lab] vitals sample failed', error))
  }

  const timer = setInterval(sampleSafely, SAMPLE_MS)
  timer.unref()

  async function instance(): Promise<InstanceVitals> {
    const memory = await readMemory()
    const disk = await readDisk(DISK_PATH)
    return {
      arch: arch(),
      cores: cpus().length,
      uptimeSeconds: uptime(),
      load: loadavg(),
      cpu,
      memory,
      disk,
    }
  }

  return { instance, history: () => history }
}
