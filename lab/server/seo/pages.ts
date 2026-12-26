import type { Project } from '../../shared/types.ts'
import { NAME, ROLE, SUMMARY } from '../../shared/site.ts'
import { listProjects } from '../registry.ts'
import { homeData, projectData } from './structuredData.ts'

export interface Page {
  status: 200 | 404
  title: string
  description: string
  path: string
  indexable: boolean
  /** Whether visits are counted. The admin's are not. */
  tracked: boolean
  structuredData: object[]
  heading: string
  intro: string
  links: { label: string; href: string }[]
}

const ROOM_PATH = /^\/p\/([^/]+)\/?$/

export function roomPath(project: Project) {
  return `/p/${encodeURIComponent(project.id)}`
}

export function visibleProjects() {
  return listProjects().filter((project) => project.enabled)
}

function homePage(): Page {
  const projects = visibleProjects()
  return {
    status: 200,
    title: `${NAME} · Electronics and software engineer`,
    description: SUMMARY,
    path: '/',
    indexable: true,
    tracked: true,
    structuredData: homeData(projects),
    heading: NAME,
    intro: ROLE,
    links: projects.map((project) => ({ label: project.name, href: roomPath(project) })),
  }
}

function projectPage(project: Project): Page {
  const year = project.created.slice(0, 4)
  return {
    status: 200,
    title: `${project.name} (${year}) · ${NAME}`,
    description: project.blurb,
    path: roomPath(project),
    indexable: true,
    tracked: true,
    structuredData: projectData(project),
    heading: project.name,
    intro: project.story,
    links: [
      { label: 'Open', href: project.url },
      { label: `All projects by ${NAME}`, href: '/' },
    ],
  }
}

function missingPage(path: string): Page {
  return {
    status: 404,
    title: `Not found · ${NAME}`,
    description: SUMMARY,
    path,
    indexable: false,
    tracked: true,
    structuredData: [],
    heading: 'Not found',
    intro: 'There is nothing at this address.',
    links: [{ label: `All projects by ${NAME}`, href: '/' }],
  }
}

function adminPage(): Page {
  return {
    ...missingPage('/admin'),
    status: 200,
    tracked: false,
    title: `Admin · ${NAME}`,
    heading: 'Admin',
  }
}

function projectIdIn(path: string) {
  const match = ROOM_PATH.exec(path)
  if (!match) {
    return null
  }
  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}

export function pageFor(path: string): Page {
  if (path === '/') {
    return homePage()
  }
  if (path === '/admin' || path === '/admin/') {
    return adminPage()
  }
  const id = projectIdIn(path)
  const project = visibleProjects().find((candidate) => candidate.id === id)
  return project ? projectPage(project) : missingPage(path)
}
