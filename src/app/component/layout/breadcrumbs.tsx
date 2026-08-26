import Link from "next/link";
import { IconChevronRight } from "@tabler/icons-react";

interface Crumb {
  label: string;
  href?: string;
}

export default function Breadcrumbs({
  items,
  className = "",
}: {
  items: Crumb[];
  className?: string;
}) {
  if (!items.length) return null;

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-[var(--ocean-text-secondary)]">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="rounded transition-colors hover:text-[var(--ocean-accent-dark)]"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? "page" : undefined}
                  className={last ? "font-semibold text-[var(--ocean-text)]" : ""}
                >
                  {item.label}
                </span>
              )}
              {!last && (
                <IconChevronRight
                  size={14}
                  className="text-[var(--ocean-text-muted)]"
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
