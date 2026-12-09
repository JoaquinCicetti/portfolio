import { useEffect, useRef } from 'react'
import { useDeployment } from './useDeployment.ts'

interface DeployLogProps {
  title: string
  uuid: string
  onClose: () => void
  onFinished: () => void
}

export function DeployLog({ title, uuid, onClose, onFinished }: DeployLogProps) {
  const deployment = useDeployment(uuid, onFinished)
  const logBox = useRef<HTMLPreElement>(null)
  const lineCount = deployment?.logs.length ?? 0
  const statusLabel = deployment?.status ?? 'queued'
  const logText = deployment?.logs.join('\n') || 'Waiting for Coolify…'

  useEffect(() => {
    const box = logBox.current
    box?.scrollTo({ top: box.scrollHeight })
  }, [lineCount])

  return (
    <section className="mt-8 rounded-lg border border-line bg-black/30">
      <div className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-xs text-ink-muted">
        <span>
          deploy · {title} · {statusLabel}
        </span>
        <button onClick={onClose} className="hover:text-ink">
          close
        </button>
      </div>
      <pre
        ref={logBox}
        className="max-h-72 overflow-auto p-4 font-mono text-xs leading-relaxed text-ink-muted"
      >
        {logText}
      </pre>
    </section>
  )
}
