import { readFile } from 'node:fs/promises'
import { freemem, totalmem } from 'node:os'
import type { Capacity } from '../../shared/vitals.ts'

const MEMINFO = '/proc/meminfo'
const BYTES_PER_KB = 1024

function readField(meminfo: string, field: string): number | undefined {
  const pattern = new RegExp(`^${field}:\\s+(\\d+) kB`, 'm')
  const match = meminfo.match(pattern)
  if (!match) {
    return undefined
  }
  return Number(match[1]) * BYTES_PER_KB
}

function readFromOs(): Capacity {
  const totalBytes = totalmem()
  return { usedBytes: totalBytes - freemem(), totalBytes }
}

export async function readMemory(): Promise<Capacity> {
  let meminfo: string
  try {
    meminfo = await readFile(MEMINFO, 'utf8')
  } catch {
    return readFromOs()
  }

  const totalBytes = readField(meminfo, 'MemTotal')
  const availableBytes = readField(meminfo, 'MemAvailable')
  if (totalBytes === undefined || availableBytes === undefined) {
    return readFromOs()
  }
  return { usedBytes: totalBytes - availableBytes, totalBytes }
}
