import { mkdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { extract } from 'tar'

const ROOT = process.env.STATIC_ROOT ?? join(import.meta.dirname, '..', '.data', 'sites')
const DISABLED_MARKER = '.disabled'
const ALLOWED_ENTRY_TYPES = new Set(['File', 'OldFile', 'Directory'])

async function exists(path: string) {
  try {
    await stat(path)
    return true
  } catch {
    return false
  }
}

function siteDir(name: string) {
  return join(ROOT, name)
}

async function extractInto(dir: string, archive: ReadableStream<Uint8Array>) {
  await mkdir(dir, { recursive: true })
  await extract({
    input: archive,
    cwd: dir,
    strict: true,
    filter: (_path, entry) => ALLOWED_ENTRY_TYPES.has(String(entry.type)),
  })
  const hasIndex = await exists(join(dir, 'index.html'))
  if (!hasIndex) {
    throw new Error('archive has no index.html at its root')
  }
}

export async function publishSite(name: string, archive: ReadableStream<Uint8Array>) {
  const live = siteDir(name)
  const incoming = join(ROOT, `.incoming-${name}-${Date.now()}`)
  const previous = join(ROOT, `.previous-${name}-${Date.now()}`)

  try {
    await extractInto(incoming, archive)
  } catch (error) {
    await rm(incoming, { recursive: true, force: true })
    throw error
  }

  const wasDisabled = await exists(join(live, DISABLED_MARKER))
  if (wasDisabled) {
    await writeFile(join(incoming, DISABLED_MARKER), '')
  }

  const hadLive = await exists(live)
  if (hadLive) {
    await rename(live, previous)
  }
  await rename(incoming, live)
  await rm(previous, { recursive: true, force: true })
}

export async function setSiteEnabled(name: string, enabled: boolean) {
  const live = siteDir(name)
  const marker = join(live, DISABLED_MARKER)
  if (enabled) {
    await rm(marker, { force: true })
    return
  }
  await mkdir(live, { recursive: true })
  await writeFile(marker, '')
}
