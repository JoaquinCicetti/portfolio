import { createHttpCoolify } from './http.ts'
import { createMockCoolify } from './mock.ts'
import type { Coolify } from './types.ts'

export type { AppState, Coolify, CoolifyApp } from './types.ts'

export function createCoolify(): Coolify {
  const url = process.env.COOLIFY_URL
  const token = process.env.COOLIFY_TOKEN

  if (url && token) {
    return createHttpCoolify(url, token)
  }
  console.warn('[lab] COOLIFY_URL/COOLIFY_TOKEN not set, using the mock')
  return createMockCoolify()
}
