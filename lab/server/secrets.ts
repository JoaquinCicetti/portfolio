import { createHash, timingSafeEqual } from 'node:crypto'

export function sha256(value: string) {
  return createHash('sha256').update(value).digest()
}

export function matchesSecret(candidate: unknown, secret: string): boolean {
  if (!secret) {
    return false
  }
  if (typeof candidate !== 'string' || candidate === '') {
    return false
  }
  return timingSafeEqual(sha256(candidate), sha256(secret))
}
