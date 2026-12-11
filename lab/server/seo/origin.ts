import { ORIGIN } from '../../shared/site.ts'

export const SITE_ORIGIN = process.env.SITE_ORIGIN ?? ORIGIN

export function absolute(path: string) {
  return `${SITE_ORIGIN}${path}`
}
