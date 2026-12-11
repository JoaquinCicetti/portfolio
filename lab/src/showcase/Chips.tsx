interface Props {
  items: string[]
  color: string
}

export function Chips({ items, color }: Props) {
  const borderColor = `color-mix(in srgb, ${color} 45%, transparent)`

  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-full border px-3 py-1 font-mono text-[11px] text-ink"
          style={{ borderColor }}
        >
          {item}
        </li>
      ))}
    </ul>
  )
}
