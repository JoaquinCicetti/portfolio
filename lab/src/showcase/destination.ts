import type { ProjectView } from '../../shared/types.ts'

/** Links open with no referrer, so the address itself says who sent the visit. */
export function tagged(address: string) {
  const url = new URL(address)
  if (url.hostname === 'github.com') {
    return address
  }
  url.searchParams.set('utm_source', 'portfolio')
  url.searchParams.set('utm_medium', 'referral')
  return url.href
}

export function destinationOf(project: ProjectView) {
  const isOffline = project.status === 'stopped'
  if (isOffline && project.repo) {
    return tagged(project.repo)
  }
  return tagged(project.url)
}
