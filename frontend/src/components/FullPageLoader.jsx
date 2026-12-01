export default function FullPageLoader({ label = 'Opening MemoryLane...' }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-ivory" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-4">
        <span className="size-10 animate-spin rounded-full border-4 border-parchment border-t-sienna" />
        <p className="font-hand text-2xl text-ink-soft">{label}</p>
      </div>
    </div>
  );
}
