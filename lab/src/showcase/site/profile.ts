import { GITHUB } from '../../../shared/site.ts'

export interface ContactLink {
  label: string
  href: string
}

export { ROLE } from '../../../shared/site.ts'

export const PLACE = 'Argentina'

export const TIME_ZONE = 'America/Argentina/Buenos_Aires'

export const LANGUAGES = ['Español', 'English']

export const INFRA = ['Oracle Ampere A1', 'Coolify', 'OpenTofu']

export const CONTACT_LINKS: ContactLink[] = [{ label: 'GitHub', href: GITHUB }]
