import { CONTACT_LINKS } from './profile.ts'

export function ContactLinks({ className = '' }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 ${className}`}>
      {CONTACT_LINKS.map((link) => (
        <li key={link.label}>
          <a
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="group relative pb-1 transition-colors hover:text-ink"
          >
            {link.label} ↗
            <span className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-current transition-transform duration-500 group-hover:scale-x-100" />
          </a>
        </li>
      ))}
    </ul>
  )
}
