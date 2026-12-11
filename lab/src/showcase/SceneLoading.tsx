const STRAND_A = 'M20 0C60 40 60 80 20 120S-20 200 20 240'
const STRAND_B = 'M20 0C-20 40 -20 80 20 120S60 200 20 240'
const RUNGS = [30, 60, 90, 150, 180, 210]

export function SceneLoading() {
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-8 sm:left-1/2"
    >
      <svg viewBox="-20 -10 80 260" className="h-56 overflow-visible" aria-hidden="true">
        <g stroke="var(--color-accent-soft)" strokeOpacity="0.25">
          {RUNGS.map((y) => (
            <path key={y} d={`M-6 ${y}H46`} className="breathe" />
          ))}
        </g>
        <g
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d={STRAND_A} pathLength={1} className="draw-loop" />
          <path d={STRAND_B} pathLength={1} className="draw-loop" />
        </g>
      </svg>
      <p className="breathe font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
        Growing the strand…
      </p>
    </div>
  )
}
