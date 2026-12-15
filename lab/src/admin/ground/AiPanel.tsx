import type { AiReading, AiVitals, LoadedModel } from '../../../shared/vitals.ts'
import { formatCapacity, formatGigabytes } from './format.ts'
import { UsageTile } from './UsageTile.tsx'

const HEADING = 'font-display text-2xl font-light'
const NOTE = 'font-mono text-[11px] text-ink-muted'

function modelLabel(model: LoadedModel): string {
  return `${model.name} ${formatGigabytes(model.memoryBytes)} GB`
}

function AiTiles({ vitals }: { vitals: AiVitals }) {
  const { cores, memory, models } = vitals
  const modelBytes = models.reduce((total, model) => total + model.memoryBytes, 0)
  const modelNames = models.map(modelLabel).join(' · ')

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <UsageTile label="CPU" ratio={vitals.cpu} detail={`across ${cores} cores`} />
      <UsageTile
        label="Memory"
        ratio={memory.usedBytes / memory.totalBytes}
        detail={`${formatCapacity(memory.usedBytes, memory.totalBytes)} in containers`}
      />
      <UsageTile
        label="Models loaded"
        ratio={modelBytes / memory.totalBytes}
        reading={String(models.length)}
        detail={modelNames || 'none in memory'}
      />
    </div>
  )
}

export function AiPanel({ reading }: { reading: AiReading }) {
  if (reading.state === 'off') {
    return null
  }
  const isUp = reading.state === 'up'

  return (
    <section className="mt-12">
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className={HEADING}>AI server</h2>
        {isUp && (
          <p className={NOTE}>
            {reading.vitals.cores} cores · {reading.vitals.containers} containers
          </p>
        )}
      </header>
      {isUp && <AiTiles vitals={reading.vitals} />}
      {!isUp && <p className={NOTE}>Not answering. Its services below show no load.</p>}
    </section>
  )
}
