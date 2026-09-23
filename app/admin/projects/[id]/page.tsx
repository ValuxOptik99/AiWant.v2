import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, FileText, ListChecks } from "lucide-react";
import { PROJECT_STATUS_LABELS, formatDate } from "@/lib/portal-utils";
import { ADMIN_PROJECT_STATUS_COLORS } from "@/lib/admin-status-colors";
import ProjectEditForm from "@/components/admin/ProjectEditForm";

type Props = { params: Promise<{ id: string }> };

export default async function AdminProjectDetailPage({ params }: Props) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      client: { select: { id: true, name: true, company: true, email: true } },
      milestones: { orderBy: { order: "asc" } },
      documents: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });

  if (!project) notFound();

  const clients = await prisma.user.findMany({
    where: { role: { not: "ADMIN" } },
    select: { id: true, name: true, company: true, email: true },
    orderBy: { name: "asc" },
  });

  return (
    <div className="max-w-5xl space-y-6 md:space-y-8">
      {/* Mobile header: back + title wraps on line 1, client + status on line 2 */}
      <div className="sm:hidden space-y-2">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
            style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold break-words min-w-0" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{project.name}</h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap pl-[56px]">
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>
            Client: {project.client.name}
            {project.client.company ? ` · ${project.client.company}` : ""}
          </p>
          <span
            className="px-3 py-1 rounded-full text-xs font-semibold"
            style={ADMIN_PROJECT_STATUS_COLORS[project.status]}
          >
            {PROJECT_STATUS_LABELS[project.status]}
          </span>
        </div>
      </div>

      {/* Desktop header: unchanged from prompt 3 */}
      <div className="hidden sm:flex items-center gap-3 flex-wrap">
        <Link
          href="/admin/projects"
          className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
          style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0">
          <h1 className="text-xl md:text-2xl font-bold truncate" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>{project.name}</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--color-text-secondary)" }}>
            Client: {project.client.name}
            {project.client.company ? ` · ${project.client.company}` : ""}
          </p>
        </div>
        <span
          className="ml-auto px-3 py-1 rounded-full text-xs font-semibold"
          style={ADMIN_PROJECT_STATUS_COLORS[project.status]}
        >
          {PROJECT_STATUS_LABELS[project.status]}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="order-2 lg:order-1 lg:col-span-2 space-y-6">
          <ProjectEditForm project={project} clients={clients} />
        </div>

        <div className="order-1 lg:order-2 space-y-4">
          <Link
            href={`/admin/projects/${project.id}/documents`}
            className="flex items-center gap-3 p-4 rounded-xl transition-shadow hover:shadow-md"
            style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(212,168,67,0.1)" }}>
              <FileText size={18} style={{ color: "var(--color-gold)" }} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>Documente</p>
              <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{project.documents.length} fișiere</p>
            </div>
          </Link>

          <Link
            href={`/admin/projects/${project.id}/milestones`}
            className="flex items-center gap-3 p-4 rounded-xl transition-shadow hover:shadow-md"
            style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(16,185,129,0.1)" }}>
              <ListChecks size={18} style={{ color: "#10B981" }} />
            </div>
            <div>
              <p className="text-sm font-semibold" style={{ color: "var(--color-text-primary)" }}>Milestone-uri</p>
              <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>
                {project.milestones.filter((m) => m.completed).length}/{project.milestones.length} completate
              </p>
            </div>
          </Link>

          <div className="p-4 rounded-xl space-y-3" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--color-text-secondary)" }}>Info proiect</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-secondary)" }}>Data start</span>
                <span style={{ color: "var(--color-text-primary)" }}>{project.startDate ? formatDate(project.startDate) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-secondary)" }}>Data finalizare</span>
                <span style={{ color: "var(--color-text-primary)" }}>{project.endDate ? formatDate(project.endDate) : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--color-text-secondary)" }}>Valoare totală</span>
                <span style={{ color: "var(--color-text-primary)" }}>{project.totalValue ? `€${project.totalValue.toLocaleString()}` : "—"}</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span style={{ color: "var(--color-text-secondary)" }}>Abonament lunar</span>
                <span className="text-right">
                  <span style={{ color: "var(--color-text-primary)" }}>{project.monthlyFee ? `€${project.monthlyFee}/lună` : "—"}</span>
                  {project.monthlyFee && project.totalValue && project.totalValue > 0 && (
                    <span className="block text-xs" style={{ color: "var(--color-text-secondary)" }}>
                      ({((project.monthlyFee / project.totalValue) * 100).toFixed(1).replace(".", ",")}% din valoarea proiectului)
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
