import type { LoadedModel } from '../../../shared/vitals.ts'

const TIMEOUT_MS = 4000

interface RawLoadedModel {
  name: string
  size: number
}

interface RawLoaded {
  models?: RawLoadedModel[]
}

function toLoadedModel(raw: RawLoadedModel): LoadedModel {
  return { name: raw.name, memoryBytes: raw.size }
}

export async function readLoadedModels(baseUrl: string): Promise<LoadedModel[]> {
  const response = await fetch(`${baseUrl}/api/ps`, {
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!response.ok) {
    throw new Error(`models → ${response.status}`)
  }
  const loaded = (await response.json()) as RawLoaded
  return (loaded.models ?? []).map(toLoadedModel)
}
