export default function Loading() {
  return (
    <div className="min-h-screen pt-32 pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div className="h-10 w-2/3 mx-auto bg-[#F3E3C5]/70 rounded animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl bg-[#F3E3C5]/70 animate-pulse h-96" />
          ))}
        </div>
      </div>
    </div>
  );
}