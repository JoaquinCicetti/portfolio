import type { Project } from '../../shared/types.ts'
import { GITHUB, NAME, ROLE } from '../../shared/site.ts'
import { absolute } from './origin.ts'

const CONTEXT = 'https://schema.org'

function person() {
  return {
    '@type': 'Person',
    name: NAME,
    url: absolute('/'),
    jobTitle: 'Electronics and software engineer',
    description: ROLE,
    sameAs: [GITHUB],
  }
}

export function homeData(projects: Project[]) {
  const website = {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name: NAME,
    url: absolute('/'),
  }
  const profile = {
    '@context': CONTEXT,
    '@type': 'ProfilePage',
    mainEntity: person(),
    hasPart: projects.map((project) => ({
      '@type': 'CreativeWork',
      name: project.name,
      url: absolute(`/p/${encodeURIComponent(project.id)}`),
    })),
  }
  return [website, profile]
}

export function projectData(project: Project) {
  const work = {
    '@context': CONTEXT,
    '@type': project.repo ? 'SoftwareSourceCode' : 'CreativeWork',
    name: project.name,
    description: project.story,
    url: absolute(`/p/${encodeURIComponent(project.id)}`),
    sameAs: project.url,
    dateCreated: project.created,
    keywords: [...project.tags, ...project.stack].join(', '),
    author: person(),
    codeRepository: project.repo,
  }
  return [work]
}
