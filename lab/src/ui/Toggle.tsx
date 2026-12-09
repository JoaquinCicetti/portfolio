interface ToggleProps {
  on: boolean
  disabled?: boolean
  onChange: (on: boolean) => void
}

export function Toggle({ on, disabled, onChange }: ToggleProps) {
  const trackColor = on ? 'bg-accent' : 'bg-line'
  const knobOffset = on ? 'translate-x-5.5' : 'translate-x-0.5'

  return (
    <button
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${trackColor}`}
    >
      <span
        className={`absolute left-0 top-0.5 size-5 rounded-full bg-ink transition-transform ${knobOffset}`}
      />
    </button>
  )
}
