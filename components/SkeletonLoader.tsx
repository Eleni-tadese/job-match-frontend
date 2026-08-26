export default function SkeletonLoader() {
  return (
    <div className="animate-pulse space-y-8">
      {/* Header filter placeholders */}
      <div className="space-y-3">
        <div className="h-8 w-48 rounded bg-[#e4e2db]/70" />
        <div className="h-4 w-72 rounded bg-[#e4e2db]/50" />
        <div className="flex gap-3 pt-2">
          <div className="h-8 w-32 rounded bg-[#e4e2db]/60" />
          <div className="h-8 w-32 rounded bg-[#e4e2db]/60" />
          <div className="h-8 w-40 rounded bg-[#e4e2db]/60 ml-auto" />
        </div>
      </div>

      {/* Grid cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-lg border border-[#e4e2db] bg-white p-6 shadow-xs"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="h-3 w-24 rounded bg-[#e4e2db]/70" />
              <div className="h-4 w-16 rounded bg-[#e4e2db]/60" />
            </div>
            <div className="h-6 w-3/4 rounded bg-[#e4e2db]/80 mb-3" />
            <div className="flex gap-2 mb-4">
              <div className="h-5 w-24 rounded bg-[#e4e2db]/50" />
              <div className="h-5 w-20 rounded bg-[#e4e2db]/50" />
            </div>
            <div className="space-y-2 mb-6">
              <div className="h-3 w-full rounded bg-[#e4e2db]/40" />
              <div className="h-3 w-5/6 rounded bg-[#e4e2db]/40" />
            </div>
            <div className="h-10 w-full rounded bg-[#e4e2db]/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
