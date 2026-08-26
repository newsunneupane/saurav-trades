export default function Loading() {
  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="h-10 w-2/3 mx-auto bg-[color-mix(in_srgb,var(--ocean-panel)_70%,transparent)] rounded animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] bg-linear-to-b from-[var(--ocean-surface-light)] to-[var(--ocean-surface)] p-3 sm:p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-[var(--ocean-surface-light)] animate-pulse" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-[color-mix(in_srgb,var(--ocean-panel)_10%,transparent)] animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-[color-mix(in_srgb,var(--ocean-accent-dark)_25%,transparent)] animate-pulse" />
              </div>
              <div className="mt-4 h-10 rounded-xl bg-[color-mix(in_srgb,var(--ocean-accent)_40%,transparent)] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}