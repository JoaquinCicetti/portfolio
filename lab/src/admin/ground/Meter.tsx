export function Meter({ ratio }: { ratio: number }) {
  const clamped = Math.min(1, Math.max(0, ratio))
  const width = `${clamped * 100}%`

  return (
    <div className="flex h-11 items-end">
      <div className="h-1 w-full overflow-hidden rounded-full bg-line">
        <div
          className="h-full rounded-full bg-accent-soft transition-[width] duration-700"
          style={{ width }}
        />
      </div>
    </div>
  )
}
