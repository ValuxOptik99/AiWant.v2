import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { UserRole } from "@prisma/client";
import { formatDate } from "@/lib/portal-utils";
import { CheckCircle, Clock } from "lucide-react";

const ROLE_LABEL: Record<UserRole, string> = { ADMIN: "Admin", CLIENT: "Client", PENDING: "In asteptare" };
const ROLE_COLOR: Record<UserRole, string> = { ADMIN: "#3B82F6", CLIENT: "#10B981", PENDING: "#F59E0B" };

type Props = { searchParams: Promise<{ role?: string; q?: string }> };

export default async function AdminClientsPage({ searchParams }: Props) {
  const { role, q } = await searchParams;

  const clients = await prisma.user.findMany({
    where: {
      role: role ? { equals: role as UserRole } : { in: ["CLIENT", "PENDING"] },
      OR: q ? [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }] : undefined,
    },
    include: { _count: { select: { projects: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-5xl space-y-6 md:space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Clienți</h1>
      </div>

      <div className="rounded-xl overflow-hidden" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
        <div
          className="p-4 border-b flex gap-2 overflow-x-auto snap-x snap-mandatory md:flex-wrap md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ borderColor: "var(--color-border)" }}
        >
          {(["", "CLIENT", "PENDING"] as const).map((r) => (
            <Link
              key={r}
              href={r ? `/admin/clients?role=${r}` : "/admin/clients"}
              className="flex-shrink-0 snap-start min-h-10 flex items-center px-3 py-1.5 rounded-full text-xs font-medium"
              style={{ background: role === r || (!role && !r) ? "var(--color-gold)" : "var(--color-surface-warm)", color: role === r || (!role && !r) ? "#fff" : "var(--color-text-secondary)", border: "1px solid var(--color-border)" }}
            >
              {r === "CLIENT" ? "Clienți activi" : r === "PENDING" ? "În așteptare" : "Toți"}
            </Link>
          ))}
        </div>

        {/* Mobile cards */}
        <div className="md:hidden">
          {clients.map((u) => {
            const cfg = u.registrationConfig as { projectName?: string; estimateLow?: number; estimateHigh?: number } | null;
            return (
              <div key={u.id} className="p-4 border-b last:border-0" style={{ borderColor: "var(--color-border)" }}>
                <p className="font-medium break-words" style={{ color: "var(--color-text-primary)" }}>{u.name}</p>
                {cfg && (
                  <span
                    className="block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full w-fit"
                    style={{ background: "rgba(212,168,67,0.12)", color: "var(--color-gold)" }}
                  >
                    Configurație: {cfg.projectName} · {cfg.estimateLow?.toLocaleString("ro-RO")}–{cfg.estimateHigh?.toLocaleString("ro-RO")} EUR
                  </span>
                )}
                <p className="text-xs mt-1.5 break-all" style={{ color: "var(--color-text-secondary)" }}>{u.email}</p>
                <p className="text-xs mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{u.company ?? "—"}</p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: ROLE_COLOR[u.role] + "18", color: ROLE_COLOR[u.role] }}>
                    {ROLE_LABEL[u.role]}
                  </span>
                  {u.role === "CLIENT" && (
                    <span className="flex items-center gap-1 text-xs" style={{ color: u.onboardingCompleted ? "#10B981" : "#F59E0B" }}>
                      {u.onboardingCompleted ? <CheckCircle size={12} /> : <Clock size={12} />}
                      {u.onboardingCompleted ? "Onboarding complet" : "Onboarding incomplet"}
                    </span>
                  )}
                </div>
                <p className="text-xs mt-2" style={{ color: "var(--color-text-secondary)" }}>
                  {u._count.projects} proiecte · înregistrat {formatDate(u.createdAt)}
                </p>
                <Link
                  href={`/admin/clients/${u.id}`}
                  className="mt-3 w-full flex items-center justify-center text-sm font-semibold rounded-lg"
                  style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)", minHeight: 44 }}
                >
                  Gestionează
                </Link>
              </div>
            );
          })}
          {clients.length === 0 && <p className="text-sm text-center py-10" style={{ color: "var(--color-text-secondary)" }}>Niciun client găsit.</p>}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface-warm)" }}>
                {["Nume", "Email", "Firma", "Rol", "Onboarding", "Proiecte", "Inregistrat", "Actiuni"].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {clients.map((u) => (
                <tr key={u.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                  <td className="px-5 py-4 font-medium" style={{ color: "var(--color-text-primary)" }}>
                    {u.name}
                    {u.registrationConfig && (() => {
                      const cfg = u.registrationConfig as { projectName?: string; estimateLow?: number; estimateHigh?: number };
                      return (
                        <span
                          className="block mt-1 text-xs font-semibold px-2 py-0.5 rounded-full w-fit"
                          style={{ background: "rgba(212,168,67,0.12)", color: "var(--color-gold)" }}
                        >
                          Configurație: {cfg.projectName} · {cfg.estimateLow?.toLocaleString("ro-RO")}–{cfg.estimateHigh?.toLocaleString("ro-RO")} EUR
                        </span>
                      );
                    })()}
                  </td>
                  <td className="px-5 py-4" style={{ color: "var(--color-text-secondary)" }}>{u.email}</td>
                  <td className="px-5 py-4" style={{ color: "var(--color-text-secondary)" }}>{u.company ?? "—"}</td>
                  <td className="px-5 py-4">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: ROLE_COLOR[u.role] + "18", color: ROLE_COLOR[u.role] }}>
                      {ROLE_LABEL[u.role]}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {u.role === "CLIENT" ? (
                      <div className="flex items-center gap-1 text-xs" style={{ color: u.onboardingCompleted ? "#10B981" : "#F59E0B" }}>
                        {u.onboardingCompleted ? <CheckCircle size={12} /> : <Clock size={12} />}
                        {u.onboardingCompleted ? "Complet" : "Incomplet"}
                      </div>
                    ) : <span style={{ color: "var(--color-text-secondary)" }}>—</span>}
                  </td>
                  <td className="px-5 py-4 text-center" style={{ color: "var(--color-text-secondary)" }}>{u._count.projects}</td>
                  <td className="px-5 py-4" style={{ color: "var(--color-text-secondary)" }}>{formatDate(u.createdAt)}</td>
                  <td className="px-5 py-4">
                    <Link href={`/admin/clients/${u.id}`} className="text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}>
                      Gestionează
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {clients.length === 0 && <p className="text-sm text-center py-10" style={{ color: "var(--color-text-secondary)" }}>Niciun client găsit.</p>}
        </div>
      </div>
    </div>
  );
}
