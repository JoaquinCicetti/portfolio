import { statfs } from 'node:fs/promises'
import type { Capacity } from '../../shared/vitals.ts'

export async function readDisk(path: string): Promise<Capacity> {
  const stats = await statfs(path)
  const totalBytes = stats.blocks * stats.bsize
  const freeBytes = stats.bfree * stats.bsize
  return { usedBytes: totalBytes - freeBytes, totalBytes }
}
