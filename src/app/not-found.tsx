import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen pt-32 pb-16 flex items-center justify-center px-4">
      <div className="text-center">
        <p className="text-6xl font-bold text-[var(--ocean-text)] mb-4">404</p>
        <h1 className="text-2xl font-bold text-[var(--ocean-text)] mb-2">Page not found</h1>
        <p className="text-[var(--ocean-text-secondary)] mb-6">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          href="/"
          className="inline-flex px-6 py-3 rounded-xl text-[var(--ocean-text)] font-semibold bg-linear-to-r from-[var(--ocean-accent)] to-[var(--ocean-accent-dark)] shadow-lg shadow-orange-900/20 hover:shadow-xl transition-all"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}
