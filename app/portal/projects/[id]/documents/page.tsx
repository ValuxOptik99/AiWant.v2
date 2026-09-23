import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Download } from "lucide-react";
import { DOCUMENT_TYPE_LABEL, DOCUMENT_TYPE_COLOR, INVOICE_STATUS_LABEL, INVOICE_STATUS_COLOR, formatDate, formatFileSize } from "@/lib/portal-utils";
import { DocumentType } from "@prisma/client";
import PageHeader from "@/components/dashboard/PageHeader";
import ListCard from "@/components/dashboard/ListCard";
import ProjectBreadcrumb from "@/components/dashboard/ProjectBreadcrumb";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ type?: string }> };

export default async function ProjectDocumentsPage({ params, searchParams }: Props) {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const { id } = await params;
  const { type } = await searchParams;

  const project = await prisma.project.findFirst({ where: { id, clientId: session.user.id } });
  if (!project) notFound();

  const docs = await prisma.document.findMany({
    where: { projectId: id, ...(type ? { type: type as DocumentType } : {}) },
    orderBy: { createdAt: "desc" },
  });

  const TYPES: DocumentType[] = ["CONTRACT", "ANNEX", "INVOICE", "REPORT"];

  return (
    <div className="max-w-4xl space-y-6 md:space-y-8">
      <ProjectBreadcrumb
        backHref={`/portal/projects/${id}`}
        backLabel={project.name}
        trail={[
          { label: "Proiecte", href: "/portal/projects" },
          { label: project.name, href: `/portal/projects/${id}` },
          { label: "Documente" },
        ]}
      />

      <PageHeader title="Documente" />

      {/* Type filter — horizontally scrollable strip on mobile, wraps from md */}
      <div className="flex gap-2 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-1 md:flex-wrap md:overflow-visible md:mx-0 md:px-0 md:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link href={`/portal/projects/${id}/documents`} className="flex-shrink-0 snap-start min-h-10 flex items-center px-4 rounded-full text-sm font-medium transition-colors duration-150" style={{ background: !type ? "var(--color-gold)" : "rgba(255,255,255,0.6)", color: !type ? "#fff" : "var(--color-text-secondary)", border: "1px solid var(--color-border)" }}>
          Toate
        </Link>
        {TYPES.map((t) => (
          <Link key={t} href={`/portal/projects/${id}/documents?type=${t}`} className="flex-shrink-0 snap-start min-h-10 flex items-center px-4 rounded-full text-sm font-medium transition-colors duration-150" style={{ background: type === t ? DOCUMENT_TYPE_COLOR[t] : "rgba(255,255,255,0.6)", color: type === t ? "#fff" : "var(--color-text-secondary)", border: "1px solid var(--color-border)" }}>
            {DOCUMENT_TYPE_LABEL[t]}
          </Link>
        ))}
      </div>

      {docs.length === 0 ? (
        <div className="rounded-xl p-8 sm:p-12 text-center" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>Nu există documente în această categorie.</p>
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="space-y-3 md:hidden">
            {docs.map((doc) => (
              <ListCard key={doc.id}>
                <p className="font-medium line-clamp-2 break-words" style={{ color: "var(--color-text-primary)" }}>{doc.name}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                  <span className="font-semibold px-2.5 py-1 rounded-full" style={{ background: DOCUMENT_TYPE_COLOR[doc.type] + "18", color: DOCUMENT_TYPE_COLOR[doc.type] }}>
                    {DOCUMENT_TYPE_LABEL[doc.type]}
                  </span>
                  <span>{formatDate(doc.createdAt)}</span>
                  <span>{formatFileSize(doc.fileSize)}</span>
                </div>
                {doc.description && <p className="mt-2 text-xs" style={{ color: "var(--color-text-secondary)" }}>{doc.description}</p>}
                {doc.type === "INVOICE" && doc.invoiceStatus && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold px-2 py-0.5 rounded-full" style={{ background: INVOICE_STATUS_COLOR[doc.invoiceStatus] + "18", color: INVOICE_STATUS_COLOR[doc.invoiceStatus] }}>
                      {INVOICE_STATUS_LABEL[doc.invoiceStatus]}
                    </span>
                    {doc.invoiceAmount && <span className="font-medium" style={{ color: "var(--color-text-primary)" }}>{doc.invoiceAmount} EUR</span>}
                    {doc.invoiceDueDate && <span style={{ color: "var(--color-text-secondary)" }}>Scadent: {formatDate(doc.invoiceDueDate)}</span>}
                  </div>
                )}
                <a
                  href={`/api/portal/documents/${doc.id}/download`}
                  className="mt-3 w-full flex items-center justify-center gap-2 text-sm font-semibold rounded-lg"
                  style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)", minHeight: 44 }}
                >
                  <Download size={14} /> Descarcă
                </a>
              </ListCard>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block rounded-xl overflow-hidden" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface-warm)" }}>
                    {["Document", "Tip", "Dată", "Mărime", "Factură", "Acțiuni"].map((h) => (
                      <th key={h} className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {docs.map((doc) => (
                    <tr key={doc.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>{doc.name}</p>
                        {doc.description && <p className="text-xs mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{doc.description}</p>}
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: DOCUMENT_TYPE_COLOR[doc.type] + "18", color: DOCUMENT_TYPE_COLOR[doc.type] }}>
                          {DOCUMENT_TYPE_LABEL[doc.type]}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap" style={{ color: "var(--color-text-secondary)" }}>{formatDate(doc.createdAt)}</td>
                      <td className="px-5 py-4" style={{ color: "var(--color-text-secondary)" }}>{formatFileSize(doc.fileSize)}</td>
                      <td className="px-5 py-4">
                        {doc.type === "INVOICE" && doc.invoiceStatus && (
                          <div>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-full" style={{ background: INVOICE_STATUS_COLOR[doc.invoiceStatus] + "18", color: INVOICE_STATUS_COLOR[doc.invoiceStatus] }}>
                              {INVOICE_STATUS_LABEL[doc.invoiceStatus]}
                            </span>
                            {doc.invoiceAmount && <p className="text-xs mt-1 font-medium" style={{ color: "var(--color-text-primary)" }}>{doc.invoiceAmount} EUR</p>}
                            {doc.invoiceDueDate && <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>Scadent: {formatDate(doc.invoiceDueDate)}</p>}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <a
                          href={`/api/portal/documents/${doc.id}/download`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors duration-150"
                          style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
                        >
                          <Download size={12} /> Descarcă
                        </a>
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
  );
}
