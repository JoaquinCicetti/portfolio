import { version } from '../../../package.json'
import { ContactLinks } from './ContactLinks.tsx'
import { JcMark } from './JcMark.tsx'
import { INFRA, LANGUAGES, PLACE } from './profile.ts'
import { LocalTime } from './LocalTime.tsx'

const LABEL_CLASS = 'mb-3 text-[11px] uppercase tracking-[0.2em] text-ink-muted/70'

export function SiteFooter() {
  return (
    <footer className="border-t border-line px-6 py-16 font-mono text-xs text-ink-muted sm:px-14">
      <div className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex items-start gap-4">
          <JcMark className="size-10 shrink-0" />
          <div>
            <p className="font-sans text-base text-ink">Joaquín Cicetti</p>
            <p className="mt-1">Electronics, software and the clouds they run on.</p>
          </div>
        </div>
        <div>
          <p className={LABEL_CLASS}>Based in</p>
          <p>
            {PLACE} · <LocalTime />
          </p>
          <p className="mt-1">{LANGUAGES.join(' · ')}</p>
        </div>
        <div>
          <p className={LABEL_CLASS}>Elsewhere</p>
          <ContactLinks />
        </div>
      </div>
      <p className="mt-14 text-ink-muted/70">
        {INFRA.join(' · ')} · v{version}
      </p>
    </footer>
  )
}
