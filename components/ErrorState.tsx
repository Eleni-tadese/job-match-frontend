interface ErrorStateProps {
  onRetry: () => void;
  message?: string;
}

export default function ErrorState({ onRetry, message }: ErrorStateProps) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-[#e4e2db] bg-white p-10 text-center shadow-xs my-12">
      {/* Icon */}
      <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF0ED] text-[#B5533C]">
        <svg
          className="h-7 w-7"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </div>

      {/* Heading */}
      <h2 className="font-display text-2xl font-bold tracking-tight text-[#1B1D1B]">
        Signal Lost
      </h2>

      {/* Body */}
      <p className="mt-3 text-xs leading-relaxed text-[#6b6f6b]">
        {message ||
          "We encountered a disruption while retrieving the latest editorial listings. Our systems are attempting to re-establish the connection."}
      </p>

      {/* Error Badge */}
      <div className="my-5">
        <span className="rounded bg-[#FAF0ED] px-3 py-1 font-mono text-[10px] tracking-widest text-[#B5533C]">
          ERR_API_TIMEOUT
        </span>
      </div>

      {/* Action */}
      <button
        onClick={onRetry}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#B8860B] px-6 py-2.5 font-mono text-xs uppercase tracking-wider text-white hover:bg-[#96700a] transition shadow-xs"
      >
        <span>Retry Connection</span>
        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9" />
        </svg>
      </button>
    </div>
  );
}
