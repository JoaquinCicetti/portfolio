import type { InstanceVitals, VitalsSample } from '../../../shared/vitals.ts'
import { formatCapacity, formatUptime } from './format.ts'
import { UsageTile } from './UsageTile.tsx'

interface InstancePanelProps {
  instance: InstanceVitals
  history: VitalsSample[]
}

export function InstancePanel({ instance, history }: InstancePanelProps) {
  const { cores, memory, disk, load } = instance
  const [loadNow = 0, loadFive = 0, loadFifteen = 0] = load
  const cpuPoints = history.map((sample) => ({ at: sample.at, value: sample.cpu }))
  const memoryPoints = history.map((sample) => ({ at: sample.at, value: sample.memory }))
  const laterLoads = `5 min ${loadFive.toFixed(2)} · 15 min ${loadFifteen.toFixed(2)}`

  return (
    <section>
      <header className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-2xl font-light">Instance</h2>
        <p className="font-mono text-[11px] text-ink-muted">
          {instance.arch} · {cores} cores · up {formatUptime(instance.uptimeSeconds)}
        </p>
      </header>
      <div className="grid gap-4 sm:grid-cols-2">
        <UsageTile
          label="CPU"
          ratio={instance.cpu}
          detail={`across ${cores} cores`}
          points={cpuPoints}
        />
        <UsageTile
          label="Memory"
          ratio={memory.usedBytes / memory.totalBytes}
          detail={formatCapacity(memory.usedBytes, memory.totalBytes)}
          points={memoryPoints}
        />
        <UsageTile
          label="Disk"
          ratio={disk.usedBytes / disk.totalBytes}
          detail={formatCapacity(disk.usedBytes, disk.totalBytes)}
        />
        <UsageTile
          label="Load"
          ratio={loadNow / cores}
          reading={loadNow.toFixed(2)}
          detail={laterLoads}
        />
      </div>
    </section>
  )
}
