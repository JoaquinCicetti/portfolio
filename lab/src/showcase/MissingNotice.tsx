interface Props {
  shown: boolean
  onDismiss: () => void
}

export function MissingNotice({ shown, onDismiss }: Props) {
  if (!shown) {
    return null
  }
  return (
    <div
      role="status"
      className="rise fixed inset-x-4 top-4 z-10 mx-auto flex max-w-md items-center justify-between gap-4 rounded-full border border-line bg-panel px-5 py-3 text-sm text-ink"
    >
      <span>That project is not on show. Here is everything that is.</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="size-6 shrink-0 cursor-pointer font-mono text-ink-muted transition-colors hover:text-ink"
      >
        ×
      </button>
    </div>
  )
}
