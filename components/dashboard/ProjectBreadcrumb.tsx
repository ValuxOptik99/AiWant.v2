import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type Segment = { label: string; href?: string };

// On mobile the full trail doesn't fit, so we show a single truncated back
// link instead (e.g. "← Proiecte" on the project page, "← {project name}"
// on its sub-pages); the full trail comes back from md up.
export default function ProjectBreadcrumb({
  backHref,
  backLabel,
  trail,
}: {
  backHref: string;
  backLabel: string;
  trail: Segment[];
}) {
  return (
    <div className="flex items-center gap-2 text-sm" style={{ color: "var(--color-text-secondary)" }}>
      <Link
        href={backHref}
        className="md:hidden min-w-0 inline-flex items-center gap-1 hover:underline"
        style={{ color: "var(--color-gold)" }}
      >
        <ChevronLeft size={14} className="flex-shrink-0" />
        <span className="truncate">{backLabel}</span>
      </Link>

      <div className="hidden md:flex items-center gap-2 flex-wrap">
        {trail.map((seg, i) => (
          <span key={i} className="flex items-center gap-2">
            {i > 0 && <span>/</span>}
            {seg.href ? (
              <Link href={seg.href} className="hover:underline" style={{ color: "var(--color-gold)" }}>{seg.label}</Link>
            ) : (
              <span>{seg.label}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
