import { getProject } from './registry.ts'

function parseInfraApps(raw: string) {
  const apps = new Map<string, string>()
  for (const pair of raw.split(',')) {
    const [name, uuid] = pair.split('=')
    if (name && uuid) {
      apps.set(name.trim(), uuid.trim())
    }
  }
  return apps
}

const infraApps = parseInfraApps(process.env.INFRA_APPS ?? '')

export function coolifyUuidFor(id: string): string | undefined {
  const infraUuid = infraApps.get(id)
  if (infraUuid) {
    return infraUuid
  }
  const project = getProject(id)
  if (project?.kind !== 'app') {
    return undefined
  }
  return project.coolifyUuid || undefined
}
