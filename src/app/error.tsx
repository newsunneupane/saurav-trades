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
        <h1 className="text-2xl font-bold text-[var(--ocean-text)] mb-2">
          Something went wrong
        </h1>
        <p className="text-[var(--ocean-text-secondary)] mb-6">
          An unexpected error occurred. Please try again.
        </p>
        <button
          onClick={reset}
          className="inline-flex px-6 py-3 rounded-xl text-[var(--ocean-text)] font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all cursor-pointer"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
