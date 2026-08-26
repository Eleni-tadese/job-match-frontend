interface EmptyStateProps {
  searchQuery?: string;
  categoryQuery?: string;
  onClearFilters: () => void;
}

export default function EmptyState({
  searchQuery,
  categoryQuery,
  onClearFilters,
}: EmptyStateProps) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-dashed border-[#e4e2db] bg-white p-10 text-center my-12">
      {/* Radar Icon */}
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-dashed border-[#e4e2db] bg-[#FAFAF7] text-[#6b6f6b]">
        <svg
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>

      {/* Headline */}
      <h2 className="font-display text-2xl font-bold tracking-tight text-[#1B1D1B]">
        The archives are currently empty.
      </h2>

      {/* Subtext */}
      <p className="mt-3 text-xs leading-relaxed text-[#6b6f6b]">
        Your specific combination of filters yielded no active opportunities in
        this cycle. Consider broadening your parameters or returning at a later
        date when new listings are curated.
      </p>

      {/* Active Filter Pills */}
      {(searchQuery || categoryQuery) && (
        <div className="mt-6 flex flex-wrap justify-center gap-2 font-mono text-[11px]">
          {searchQuery && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e2db] bg-[#FAFAF7] px-3 py-1 text-[#1B1D1B]">
              Role: {searchQuery}
            </span>
          )}
          {categoryQuery && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4e2db] bg-[#FAFAF7] px-3 py-1 text-[#1B1D1B]">
              Category: {categoryQuery}
            </span>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          onClick={onClearFilters}
          className="w-full sm:w-auto rounded-md bg-[#B8860B] px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition shadow-xs"
        >
          Clear Filters
        </button>
        <button
          onClick={() => alert("Search alert preference saved!")}
          className="w-full sm:w-auto rounded-md border border-[#e4e2db] bg-white px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-[#1B1D1B] hover:bg-[#FAFAF7] transition"
        >
          Set Alert for this Search
        </button>
      </div>
    </div>
  );
}
