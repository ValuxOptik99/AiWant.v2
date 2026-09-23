import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Mail, Phone, Calendar, Briefcase, ExternalLink } from "lucide-react";
import { formatDate } from "@/lib/portal-utils";
import PageHeader from "@/components/dashboard/PageHeader";

export default async function AdminContactsPage() {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const [contacts, auditLeads] = await Promise.all([
    prisma.contactSubmission.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.auditLead.findMany({ where: { converted: true }, orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="max-w-5xl space-y-6 md:space-y-8">
      <PageHeader title="Formulare de contact" subtitle={`${contacts.length} mesaje primite`} />

      <div className="space-y-4">
        {contacts.map((c) => (
          <div
            key={c.id}
            className="p-4 sm:p-5 rounded-xl space-y-3"
            style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
              <div className="min-w-0">
                <p className="text-base font-semibold break-words" style={{ color: "var(--color-text-primary)" }}>{c.name}</p>
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <a
                    href={`mailto:${c.email}`}
                    className="flex items-center gap-1.5 text-sm hover:underline break-all"
                    style={{ color: "var(--color-gold)" }}
                  >
                    <Mail size={13} />
                    {c.email}
                  </a>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone}`}
                      className="flex items-center gap-1.5 text-sm transition-colors"
                      style={{ color: "var(--color-text-secondary)" }}
                    >
                      <Phone size={13} />
                      {c.phone}
                    </a>
                  )}
                </div>
              </div>
              <div className="flex flex-row sm:flex-col flex-wrap items-center sm:items-end gap-3 sm:gap-1 sm:flex-shrink-0">
                <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                  <Calendar size={11} />
                  {formatDate(c.createdAt)}
                </div>
                {c.projectType && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <Briefcase size={11} style={{ color: "var(--color-gold)" }} />
                    <span style={{ color: "var(--color-gold)" }}>{c.projectType}</span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words border-t pt-3" style={{ color: "var(--color-text-secondary)", borderColor: "var(--color-border)" }}>
              {c.message}
            </p>

            <div className="flex gap-2 pt-1">
              <a
                href={`mailto:${c.email}?subject=Re: Solicitare AiWANT`}
                className="flex items-center justify-center px-4 rounded-xl text-xs font-semibold transition-all hover:opacity-80"
                style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)", minHeight: 44 }}
              >
                Răspunde
              </a>
            </div>
          </div>
        ))}

        {contacts.length === 0 && (
          <div
            className="py-16 text-center rounded-xl"
            style={{ border: "1px dashed var(--color-border)", color: "var(--color-text-secondary)" }}
          >
            Niciun mesaj primit încă.
          </div>
        )}
      </div>

      {/* Audit leads */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Audituri</h2>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-secondary)" }}>{auditLeads.length} lead-uri din auditul gratuit</p>
        </div>

        {auditLeads.length === 0 ? (
          <div
            className="py-16 text-center rounded-xl"
            style={{ border: "1px dashed var(--color-border)", color: "var(--color-text-secondary)" }}
          >
            Niciun lead din audit încă.
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="md:hidden space-y-3">
              {auditLeads.map((lead) => (
                <div key={lead.id} className="rounded-xl p-4" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
                  <div className="flex items-start justify-between gap-2">
                    <a href={lead.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm hover:underline min-w-0 truncate" style={{ color: "var(--color-gold)" }}>
                      <span className="truncate">{lead.url.replace(/^https?:\/\//, "")}</span> <ExternalLink size={12} className="flex-shrink-0" />
                    </a>
                    <span className="flex-shrink-0 font-semibold text-sm" style={{ color: lead.performanceScore !== null && lead.performanceScore >= 90 ? "#10B981" : lead.performanceScore !== null && lead.performanceScore >= 50 ? "#F59E0B" : "#EF4444" }}>
                      {lead.performanceScore ?? "—"}/100
                    </span>
                  </div>
                  <p className="font-medium mt-2" style={{ color: "var(--color-text-primary)" }}>{lead.name}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    <a href={`mailto:${lead.email}`} className="flex items-center gap-1.5 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                      <Mail size={11} />
                      {lead.email}
                    </a>
                    {lead.phone && (
                      <a href={`tel:${lead.phone}`} className="flex items-center gap-1.5 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                        <Phone size={11} />
                        {lead.phone}
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs mt-2" style={{ color: "var(--color-text-secondary)" }}>
                    <Calendar size={11} />
                    {formatDate(lead.createdAt)}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block rounded-xl overflow-hidden" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface-warm)" }}>
                      {["Site", "Scor", "Contact", "Dată"].map((h) => (
                        <th key={h} className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {auditLeads.map((lead) => (
                      <tr key={lead.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                        <td className="px-5 py-4">
                          <a href={lead.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm hover:underline" style={{ color: "var(--color-gold)" }}>
                            {lead.url.replace(/^https?:\/\//, "")} <ExternalLink size={12} />
                          </a>
                        </td>
                        <td className="px-5 py-4 font-semibold" style={{ color: lead.performanceScore !== null && lead.performanceScore >= 90 ? "#10B981" : lead.performanceScore !== null && lead.performanceScore >= 50 ? "#F59E0B" : "#EF4444" }}>
                          {lead.performanceScore ?? "—"}/100
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>{lead.name}</p>
                          <div className="flex flex-wrap items-center gap-3 mt-0.5">
                            <a href={`mailto:${lead.email}`} className="flex items-center gap-1.5 text-xs transition-colors" style={{ color: "var(--color-text-secondary)" }}>
                              <Mail size={11} />
                              {lead.email}
                            </a>
                            {lead.phone && (
                              <a href={`tel:${lead.phone}`} className="flex items-center gap-1.5 text-xs transition-colors" style={{ color: "var(--color-text-secondary)" }}>
                                <Phone size={11} />
                                {lead.phone}
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs whitespace-nowrap" style={{ color: "var(--color-text-secondary)" }}>
                          <div className="flex items-center gap-1.5">
                            <Calendar size={11} />
                            {formatDate(lead.createdAt)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
