/** Shown at the top of a form when unsaved text from last time was restored. */
export function DraftNotice({ onDiscard }: { onDiscard: () => void }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-primary/30 bg-accent px-3 py-2 text-xs text-accent-foreground">
      <span>We kept what you typed last time.</span>
      <button type="button" onClick={onDiscard} className="font-medium underline hover:no-underline">
        Start over
      </button>
    </div>
  )
}
