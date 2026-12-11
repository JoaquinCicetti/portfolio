import { ContactLinks } from './ContactLinks.tsx'
import { JcMark } from './JcMark.tsx'
import { ROLE } from './profile.ts'
import { delayBy } from './delayBy.ts'

export function SiteHeader({ showsScrollHint }: { showsScrollHint: boolean }) {
  return (
    <header className="flex min-h-[72vh] flex-col justify-end px-6 pb-16 pt-24 sm:px-14">
      <div className="max-w-3xl">
        <div className="flex items-center gap-4">
          <JcMark className="size-12" />
          <p className="rise font-script text-4xl text-accent-soft" style={delayBy(200)}>
            Lab
          </p>
        </div>
        <h1
          className="rise mt-4 font-display text-6xl leading-none sm:text-8xl"
          style={delayBy(300)}
        >
          Joaquín Cicetti
        </h1>
        <p
          className="rise mt-6 max-w-xl text-xl leading-relaxed text-ink"
          style={delayBy(450)}
        >
          {ROLE}
        </p>
        <p
          className="rise mt-3 max-w-xl leading-relaxed text-ink-muted"
          style={delayBy(550)}
        >
          Below is what I build, running on a small cloud I also built: one ARM box, a lot
          of Docker, and Cloudflare in front.
        </p>
        <div className="rise mt-8" style={delayBy(650)}>
          <ContactLinks className="font-mono text-xs uppercase tracking-[0.2em] text-ink-muted" />
        </div>
        {showsScrollHint ? (
          <p
            className="rise mt-14 font-mono text-xs uppercase tracking-[0.2em] text-ink-muted"
            style={delayBy(900)}
          >
            Scroll the strand <span className="drift">↓</span>
          </p>
        ) : null}
      </div>
    </header>
  )
}
