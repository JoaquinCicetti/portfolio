import { AiPanel } from './AiPanel.tsx'
import { InstancePanel } from './InstancePanel.tsx'
import { ServicePanel } from './ServicePanel.tsx'
import { useVitals } from './useVitals.ts'

export function GroundControl({ onUnauthorized }: { onUnauthorized: () => void }) {
  const { vitals, error } = useVitals(onUnauthorized)

  return (
    <>
      {error && (
        <p className="mb-6 rounded-md border border-warn/40 bg-warn/10 px-4 py-2 font-mono text-xs text-warn">
          Signal lost: {error}. Showing the last reading.
        </p>
      )}
      {vitals?.mockCoolify && (
        <p className="mb-6 rounded-md border border-warn/40 bg-warn/10 px-4 py-2 font-mono text-xs text-warn">
          Mock Coolify: the apps below are stand-ins. The instance readings are this
          machine.
        </p>
      )}
      {!vitals && !error && (
        <p className="font-mono text-xs text-ink-muted">Acquiring signal…</p>
      )}
      {vitals && (
        <>
          <InstancePanel instance={vitals.instance} history={vitals.history} />
          <AiPanel reading={vitals.ai} />
          <ServicePanel services={vitals.services} />
        </>
      )}
    </>
  )
}
