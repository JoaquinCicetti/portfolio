import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Project } from '../shared/types.ts'
import seed from '../projects.json' with { type: 'json' }

const DATA_DIR = process.env.DATA_DIR ?? join(import.meta.dirname, '..', '.data')
const FILE = join(DATA_DIR, 'registry.json')

type Overrides = Record<string, { enabled?: boolean }>

let overrides: Overrides = {}

export async function loadRegistry(): Promise<void> {
  try {
    overrides = JSON.parse(await readFile(FILE, 'utf8')) as Overrides
  } catch {
    overrides = {}
  }
}

async function persist(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true })
  const temporary = `${FILE}.tmp`
  const content = JSON.stringify(overrides, null, 2)
  await writeFile(temporary, content)
  await rename(temporary, FILE)
}

function newestFirst(a: Project, b: Project) {
  return b.created.localeCompare(a.created)
}

export function listProjects(): Project[] {
  const projects = seed as Project[]
  const merged = projects.map((project) => {
    const enabled = overrides[project.id]?.enabled ?? project.enabled
    return { ...project, enabled }
  })
  return merged.toSorted(newestFirst)
}

export function getProject(id: string): Project | undefined {
  return listProjects().find((project) => project.id === id)
}

export async function setEnabled(id: string, enabled: boolean): Promise<void> {
  overrides[id] = { ...overrides[id], enabled }
  await persist()
}
