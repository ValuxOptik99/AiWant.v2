"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Loader2 } from "lucide-react";
import { LIGHT_INPUT_CLASS, LIGHT_INPUT_STYLE } from "@/components/dashboard/form-styles";

const DOC_TYPES = [
  { value: "CONTRACT", label: "Contract" },
  { value: "INVOICE", label: "Factură" },
  { value: "REPORT", label: "Raport" },
  { value: "PROPOSAL", label: "Propunere" },
  { value: "DESIGN", label: "Design" },
  { value: "OTHER", label: "Altele" },
];

const INVOICE_STATUSES = [
  { value: "PENDING", label: "În așteptare" },
  { value: "PAID", label: "Plătită" },
  { value: "OVERDUE", label: "Restantă" },
  { value: "CANCELLED", label: "Anulată" },
];

const labelClass = "block text-xs font-semibold uppercase tracking-wider mb-1";

const defaultDueDate = () => new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export default function DocumentUploadForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: "",
    type: "CONTRACT",
    description: "",
    invoiceNumber: "",
    invoiceAmount: "",
    invoiceDueDate: defaultDueDate(),
    invoiceStatus: "PENDING",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const isInvoice = form.type === "INVOICE";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError(null);

    const data = new FormData();
    data.append("file", file);
    data.append("projectId", projectId);
    data.append("name", form.name || file.name);
    data.append("type", form.type);
    data.append("description", form.description);
    if (isInvoice) {
      data.append("invoiceNumber", form.invoiceNumber);
      data.append("invoiceAmount", form.invoiceAmount);
      data.append("invoiceDueDate", form.invoiceDueDate);
      data.append("invoiceStatus", form.invoiceStatus);
    }

    try {
      const res = await fetch("/api/admin/documents/upload", { method: "POST", body: data });
      if (!res.ok) {
        setError("Încărcarea a eșuat. Încearcă din nou.");
        return;
      }
      setFile(null);
      setForm({ name: "", type: "CONTRACT", description: "", invoiceNumber: "", invoiceAmount: "", invoiceDueDate: defaultDueDate(), invoiceStatus: "PENDING" });
      router.refresh();
    } catch {
      setError("Încărcarea a eșuat. Încearcă din nou.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="p-4 sm:p-5 rounded-xl space-y-4"
      style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}
    >
      <h2 className="text-sm font-semibold flex items-center gap-2" style={{ color: "var(--color-text-primary)" }}>
        <Upload size={15} style={{ color: "var(--color-gold)" }} />
        Încarcă document
      </h2>

      <div>
        <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Fișier *</label>
        <input
          type="file" required
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="w-full text-sm file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:cursor-pointer"
          style={{ color: "var(--color-text-secondary)" }}
        />
      </div>

      <div>
        <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Nume document</label>
        <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Lasă gol pentru numele fișierului" />
      </div>

      <div>
        <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Tip *</label>
        <select className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.type} onChange={(e) => set("type", e.target.value)}>
          {DOC_TYPES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {isInvoice && (
        <>
          <div>
            <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Număr factură</label>
            <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.invoiceNumber} onChange={(e) => set("invoiceNumber", e.target.value)} placeholder="2024-001" />
          </div>
          <div>
            <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Sumă (€)</label>
            <input type="number" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.invoiceAmount} onChange={(e) => set("invoiceAmount", e.target.value)} placeholder="1500" />
          </div>
          <div>
            <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Scadență</label>
            <input type="date" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.invoiceDueDate} onChange={(e) => set("invoiceDueDate", e.target.value)} />
          </div>
          <div>
            <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Status factură</label>
            <select className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.invoiceStatus} onChange={(e) => set("invoiceStatus", e.target.value)}>
              {INVOICE_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </>
      )}

      <div>
        <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Descriere</label>
        <textarea className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} />
      </div>

      {error && <p className="text-xs text-center" style={{ color: "#EF4444" }}>{error}</p>}

      <button
        type="submit" disabled={loading || !file}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-50"
        style={{ background: "var(--color-gold)", color: "#0E1D33", minHeight: 44 }}
      >
        {loading ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
        {loading ? "Se încarcă..." : "Încarcă"}
      </button>
    </form>
  );
}
