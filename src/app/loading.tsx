export default function Loading() {
  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="h-10 w-2/3 mx-auto bg-[#F3E3C5]/70 rounded animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-[#0E2A20]/10 bg-linear-to-b from-[#EAF4ED] to-[#E0EEE5] p-3 sm:p-4"
            >
              <div className="aspect-square w-full rounded-xl bg-[#DCEBE1] animate-pulse" />
              <div className="mt-4 space-y-2">
                <div className="h-4 w-full rounded bg-[#0E2A20]/10 animate-pulse" />
                <div className="h-4 w-2/3 rounded bg-[#0E2A20]/10 animate-pulse" />
                <div className="h-6 w-1/3 rounded bg-[#f59e0b]/25 animate-pulse" />
              </div>
              <div className="mt-4 h-10 rounded-xl bg-[#e6be68]/40 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}