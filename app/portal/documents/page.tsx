import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Download } from "lucide-react";
import { DOCUMENT_TYPE_LABEL, DOCUMENT_TYPE_COLOR, INVOICE_STATUS_LABEL, INVOICE_STATUS_COLOR, formatDate, formatFileSize } from "@/lib/portal-utils";
import PageHeader from "@/components/dashboard/PageHeader";
import ListCard from "@/components/dashboard/ListCard";

export default async function AllDocumentsPage() {
  const session = await auth();
  if (!session) redirect("/auth/login");

  const docs = await prisma.document.findMany({
    where: { project: { clientId: session.user.id } },
    include: { project: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="max-w-5xl space-y-6 md:space-y-8">
      <PageHeader title="Toate documentele" />

      {docs.length === 0 ? (
        <div className="rounded-xl p-8 sm:p-12 text-center" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
          <p className="text-sm" style={{ color: "var(--color-text-secondary)" }}>Nu ai încă documente. Acestea vor apărea aici după ce le încărcăm.</p>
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
                <Link href={`/portal/projects/${doc.project.id}`} className="inline-block mt-2 text-xs hover:underline" style={{ color: "var(--color-navy)" }}>
                  {doc.project.name}
                </Link>
                {doc.type === "INVOICE" && doc.invoiceStatus && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="px-2 py-0.5 rounded-full" style={{ background: INVOICE_STATUS_COLOR[doc.invoiceStatus] + "18", color: INVOICE_STATUS_COLOR[doc.invoiceStatus] }}>
                      {INVOICE_STATUS_LABEL[doc.invoiceStatus]}
                    </span>
                    {doc.invoiceAmount ? <span style={{ color: "var(--color-text-primary)" }}>{doc.invoiceAmount} EUR</span> : null}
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
                    {["Document", "Proiect", "Tip", "Dată", "Mărime", ""].map((h) => (
                      <th key={h} className="text-left px-5 py-3 font-semibold text-xs uppercase tracking-wide" style={{ color: "var(--color-text-secondary)" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {docs.map((doc) => (
                    <tr key={doc.id} style={{ borderBottom: "1px solid var(--color-border)" }} className="hover:bg-[var(--color-surface-warm)] transition-colors">
                      <td className="px-5 py-4">
                        <p className="font-medium" style={{ color: "var(--color-text-primary)" }}>{doc.name}</p>
                        {doc.type === "INVOICE" && doc.invoiceStatus && (
                          <span className="text-xs font-semibold" style={{ color: INVOICE_STATUS_COLOR[doc.invoiceStatus] }}>
                            {INVOICE_STATUS_LABEL[doc.invoiceStatus]}{doc.invoiceAmount ? ` · ${doc.invoiceAmount} EUR` : ""}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <Link href={`/portal/projects/${doc.project.id}`} className="text-xs hover:underline" style={{ color: "var(--color-navy)" }}>
                          {doc.project.name}
                        </Link>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: DOCUMENT_TYPE_COLOR[doc.type] + "18", color: DOCUMENT_TYPE_COLOR[doc.type] }}>
                          {DOCUMENT_TYPE_LABEL[doc.type]}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap" style={{ color: "var(--color-text-secondary)" }}>{formatDate(doc.createdAt)}</td>
                      <td className="px-5 py-4" style={{ color: "var(--color-text-secondary)" }}>{formatFileSize(doc.fileSize)}</td>
                      <td className="px-5 py-4">
                        <a href={`/api/portal/documents/${doc.id}/download`} className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg" style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)" }}>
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
