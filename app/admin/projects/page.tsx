import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Plus, ExternalLink, Calendar } from "lucide-react";
import { PROJECT_STATUS_LABELS, formatDate } from "@/lib/portal-utils";
import { ADMIN_PROJECT_STATUS_COLORS } from "@/lib/admin-status-colors";
import PageHeader from "@/components/dashboard/PageHeader";

export default async function AdminProjectsPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const projects = await prisma.project.findMany({
    include: { client: { select: { name: true, company: true, email: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-7xl space-y-6 md:space-y-8">
      <PageHeader
        title="Proiecte"
        subtitle={`${projects.length} proiecte în total`}
        actions={
          <Link
            href="/admin/projects/new"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
            style={{ background: "var(--color-gold)", color: "#0E1D33" }}
          >
            <Plus size={16} />
            Proiect nou
          </Link>
        }
      />

      {/* Mobile cards */}
      <div className="md:hidden space-y-3">
        {projects.map((project) => (
          <div key={project.id} className="rounded-xl p-4" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium break-words" style={{ color: "var(--color-text-primary)" }}>{project.name}</p>
              <span className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold" style={ADMIN_PROJECT_STATUS_COLORS[project.status]}>
                {PROJECT_STATUS_LABELS[project.status]}
              </span>
            </div>
            {project.domain && (
              <a
                href={`https://${project.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs flex items-center gap-1 mt-1 w-fit hover:underline"
                style={{ color: "var(--color-text-secondary)" }}
              >
                {project.domain} <ExternalLink size={10} />
              </a>
            )}
            <p className="text-sm mt-2" style={{ color: "var(--color-text-primary)" }}>{project.client.name}</p>
            <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{project.client.company || project.client.email}</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>
              {project.totalValue ? <span className="font-medium" style={{ color: "var(--color-text-primary)" }}>€{project.totalValue.toLocaleString()}</span> : <span>—</span>}
              {project.monthlyFee && <span>+€{project.monthlyFee}/lună</span>}
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {project.startDate ? formatDate(project.startDate) : "—"}
              </span>
            </div>
            <Link
              href={`/admin/projects/${project.id}`}
              className="mt-3 w-full flex items-center justify-center text-sm font-semibold rounded-lg"
              style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)", minHeight: 44 }}
            >
              Gestionează
            </Link>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="px-6 py-12 text-center text-sm" style={{ color: "var(--color-text-secondary)" }}>Niciun proiect creat încă.</p>
        )}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block rounded-xl overflow-hidden" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface-warm)" }}>
                {["Proiect", "Client", "Status", "Valoare", "Data start", ""].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                  <td className="px-5 py-4">
                    <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>{project.name}</p>
                    {project.domain && (
                      <a
                        href={`https://${project.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs flex items-center gap-1 mt-0.5 w-fit hover:underline"
                        style={{ color: "var(--color-text-secondary)" }}
                      >
                        {project.domain} <ExternalLink size={10} />
                      </a>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <p style={{ color: "var(--color-text-primary)" }}>{project.client.name}</p>
                    <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{project.client.company || project.client.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className="px-2.5 py-1 rounded-full text-xs font-semibold"
                      style={ADMIN_PROJECT_STATUS_COLORS[project.status]}
                    >
                      {PROJECT_STATUS_LABELS[project.status]}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {project.totalValue ? (
                      <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>€{project.totalValue.toLocaleString()}</p>
                    ) : (
                      <span className="text-sm" style={{ color: "var(--color-text-secondary)" }}>—</span>
                    )}
                    {project.monthlyFee && (
                      <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>+€{project.monthlyFee}/lună</p>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-sm" style={{ color: "var(--color-text-secondary)" }}>
                      <Calendar size={13} />
                      {project.startDate ? formatDate(project.startDate) : "—"}
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/projects/${project.id}`}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                      style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
                    >
                      Gestionează
                    </Link>
                  </td>
                </tr>
              ))}
              {projects.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center" style={{ color: "var(--color-text-secondary)" }}>
                    Niciun proiect creat încă.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
