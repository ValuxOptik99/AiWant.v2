import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { DOCUMENT_TYPE_LABELS, INVOICE_STATUS_LABELS, INVOICE_STATUS_COLORS, formatFileSize, formatDate } from "@/lib/portal-utils";
import DocumentUploadForm from "@/components/admin/DocumentUploadForm";

type Props = { params: Promise<{ id: string }> };

export default async function AdminProjectDocumentsPage({ params }: Props) {
  const session = await auth();
  if (!session || session.user.role !== "ADMIN") redirect("/auth/login");

  const { id } = await params;
  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!project) notFound();

  const documents = await prisma.document.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-5xl space-y-6 md:space-y-8">
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/projects/${id}`}
          className="flex-shrink-0 flex items-center justify-center rounded-lg transition-colors"
          style={{ width: 44, height: 44, color: "var(--color-text-secondary)" }}
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl md:text-2xl font-bold" style={{ color: "var(--color-text-primary)", fontFamily: "var(--font-display)" }}>Documente</h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{project.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3 lg:space-y-0">
          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {documents.map((doc) => (
              <div key={doc.id} className="rounded-xl p-4" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
                <p className="font-medium break-words" style={{ color: "var(--color-text-primary)" }}>{doc.name}</p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs" style={{ color: "var(--color-text-secondary)" }}>
                  <span>{DOCUMENT_TYPE_LABELS[doc.type]}</span>
                  {doc.fileSize && <span>{formatFileSize(doc.fileSize)}</span>}
                  <span>{formatDate(doc.createdAt)}</span>
                </div>
                {doc.invoiceStatus && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full font-semibold" style={INVOICE_STATUS_COLORS[doc.invoiceStatus]}>
                      {INVOICE_STATUS_LABELS[doc.invoiceStatus]}
                    </span>
                    {doc.invoiceNumber && (
                      <span style={{ color: "var(--color-gold)" }}>#{doc.invoiceNumber} · €{doc.invoiceAmount?.toLocaleString()}</span>
                    )}
                  </div>
                )}
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 w-full flex items-center justify-center gap-2 text-sm font-semibold rounded-lg"
                  style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)", minHeight: 44 }}
                >
                  <Download size={14} /> Descarcă
                </a>
              </div>
            ))}
            {documents.length === 0 && (
              <p className="py-10 text-center text-sm rounded-xl" style={{ background: "#fff", border: "1px solid var(--color-border-warm)", color: "var(--color-text-secondary)" }}>
                Niciun document încărcat.
              </p>
            )}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block rounded-xl overflow-hidden" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--color-border)", background: "var(--color-surface-warm)" }}>
                    <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Document</th>
                    <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Tip</th>
                    <th className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>Dată</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {documents.map((doc) => (
                    <tr key={doc.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                      <td className="px-5 py-3">
                        <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>{doc.name}</p>
                        {doc.fileSize && <p className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{formatFileSize(doc.fileSize)}</p>}
                        {doc.invoiceNumber && (
                          <p className="text-xs" style={{ color: "var(--color-gold)" }}>#{doc.invoiceNumber} · €{doc.invoiceAmount?.toLocaleString()}</p>
                        )}
                      </td>
                      <td className="px-5 py-3">
                        <span className="text-xs" style={{ color: "var(--color-text-secondary)" }}>{DOCUMENT_TYPE_LABELS[doc.type]}</span>
                        {doc.invoiceStatus && (
                          <div className="mt-1">
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={INVOICE_STATUS_COLORS[doc.invoiceStatus]}>
                              {INVOICE_STATUS_LABELS[doc.invoiceStatus]}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3 text-xs" style={{ color: "var(--color-text-secondary)" }}>{formatDate(doc.createdAt)}</td>
                      <td className="px-5 py-3">
                        <a
                          href={doc.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-semibold px-3 py-1.5 rounded-lg"
                          style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}
                        >
                          Descarcă
                        </a>
                      </td>
                    </tr>
                  ))}
                  {documents.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-5 py-10 text-center text-sm" style={{ color: "var(--color-text-secondary)" }}>
                        Niciun document încărcat.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div>
          <DocumentUploadForm projectId={id} />
        </div>
      </div>
    </div>
  );
}
