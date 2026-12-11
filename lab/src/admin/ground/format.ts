const BYTES_PER_GB = 1024 ** 3
const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`
}

export function formatGigabytes(bytes: number): string {
  const gigabytes = bytes / BYTES_PER_GB
  const digits = gigabytes < 10 ? 1 : 0
  return gigabytes.toFixed(digits)
}

export function formatCapacity(usedBytes: number, totalBytes: number): string {
  return `${formatGigabytes(usedBytes)} of ${formatGigabytes(totalBytes)} GB`
}

export function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / DAY)
  const hours = Math.floor((seconds % DAY) / HOUR)
  const minutes = Math.floor((seconds % HOUR) / MINUTE)
  if (days > 0) {
    return `${days}d ${hours}h`
  }
  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

export function formatAgo(at: number, now: number): string {
  const seconds = Math.max(0, Math.round((now - at) / 1000))
  if (seconds < MINUTE) {
    return `${seconds}s ago`
  }
  return `${Math.round(seconds / MINUTE)} min ago`
}
