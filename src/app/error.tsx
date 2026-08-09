"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen pt-32 pb-16 flex items-center justify-center px-4">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-[#0E2A20] mb-2">
          Something went wrong
        </h1>
        <p className="text-[#57534e] mb-6">
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          className="inline-flex px-6 py-3 rounded-xl text-[#0E2A20] font-semibold bg-linear-to-r from-[#fdba74] to-[#f59e0b] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all cursor-pointer"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
