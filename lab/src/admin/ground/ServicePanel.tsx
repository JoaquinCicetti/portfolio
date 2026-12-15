import type { ServiceKind, ServiceVital } from '../../../shared/vitals.ts'
import { formatGigabytes, formatPercent } from './format.ts'
import { StatusDot } from '../../ui/StatusDot.tsx'

const KIND_LABEL: Record<ServiceKind, string> = {
  control: 'control plane',
  server: 'server',
  database: 'database',
  app: 'app',
  static: 'static',
}

function ServiceRow({ service }: { service: ServiceVital }) {
  const shortUrl = service.url?.replace(/^https?:\/\//, '')
  const hasLatency = service.latencyMs !== undefined
  const { usage } = service

  return (
    <li className="flex items-center gap-4 bg-paper px-5 py-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-3">
          <span className="truncate text-sm">{service.name}</span>
          <span className="font-mono text-[11px] text-ink-muted">
            {KIND_LABEL[service.kind]}
          </span>
        </div>
        {shortUrl && (
          <a
            href={service.url}
            target="_blank"
            rel="noreferrer"
            className="block truncate font-mono text-[11px] text-ink-muted hover:text-ink"
          >
            {shortUrl}
          </a>
        )}
      </div>
      {usage && (
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          {formatPercent(usage.cpu)} cpu · {formatGigabytes(usage.memoryBytes)} GB
        </span>
      )}
      {hasLatency && (
        <span className="font-mono text-[11px] tabular-nums text-ink-muted">
          {service.latencyMs} ms
        </span>
      )}
      <StatusDot status={service.status} />
    </li>
  )
}

export function ServicePanel({ services }: { services: ServiceVital[] }) {
  const upCount = services.filter((service) => service.status === 'running').length

  return (
    <section className="mt-12">
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-2xl font-light">Services</h2>
        <p className="font-mono text-[11px] text-ink-muted">
          {upCount} of {services.length} live
        </p>
      </header>
      <ul className="grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
        {services.map((service) => (
          <ServiceRow key={`${service.kind}:${service.id}`} service={service} />
        ))}
      </ul>
    </section>
  )
}
