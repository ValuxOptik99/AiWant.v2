"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { LIGHT_INPUT_CLASS, LIGHT_INPUT_STYLE } from "@/components/dashboard/form-styles";

type Client = { id: string; name: string; company: string | null; email: string };
type Project = {
  id: string;
  name: string;
  description: string | null;
  status: string;
  domain: string | null;
  totalValue: number | null;
  monthlyFee: number | null;
  gaPropertyId: string | null;
  gaMeasurementId: string | null;
  startDate: Date | null;
  endDate: Date | null;
  clientId: string;
};

const STATUS_OPTIONS = [
  { value: "DISCOVERY", label: "Discovery" },
  { value: "IN_PROGRESS", label: "În progres" },
  { value: "REVIEW", label: "Review" },
  { value: "COMPLETED", label: "Finalizat" },
  { value: "MAINTENANCE", label: "Mentenanță" },
  { value: "PAUSED", label: "Pauzat" },
];

const labelClass = "block text-xs font-semibold uppercase tracking-wider mb-1.5";

export default function ProjectEditForm({ project, clients }: { project: Project; clients: Client[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    name: project.name,
    description: project.description || "",
    status: project.status,
    domain: project.domain || "",
    clientId: project.clientId,
    totalValue: project.totalValue?.toString() || "",
    monthlyFee: project.monthlyFee?.toString() || "",
    gaPropertyId: project.gaPropertyId || "",
    gaMeasurementId: project.gaMeasurementId || "",
    startDate: project.startDate ? project.startDate.toISOString().split("T")[0] : "",
    endDate: project.endDate ? project.endDate.toISOString().split("T")[0] : "",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await fetch(`/api/admin/projects/${project.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        totalValue: form.totalValue ? parseFloat(form.totalValue) : null,
        monthlyFee: form.monthlyFee ? parseFloat(form.monthlyFee) : null,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
      }),
    });
    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 sm:p-6 rounded-xl space-y-5" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
      <h2 className="text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>Editează proiect</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Nume proiect *</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.name} onChange={(e) => set("name", e.target.value)} required />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Client *</label>
          <select className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.clientId} onChange={(e) => set("clientId", e.target.value)} required>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}{c.company ? ` (${c.company})` : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Status *</label>
          <select className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.status} onChange={(e) => set("status", e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Descriere</label>
          <textarea
            className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} rows={3}
            value={form.description} onChange={(e) => set("description", e.target.value)}
          />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Domeniu (ex: client.ro)</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.domain} onChange={(e) => set("domain", e.target.value)} placeholder="client.ro" />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Valoare totală (€)</label>
          <input type="number" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.totalValue} onChange={(e) => set("totalValue", e.target.value)} placeholder="5000" />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Abonament lunar (€)</label>
          <input type="number" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.monthlyFee} onChange={(e) => set("monthlyFee", e.target.value)} placeholder="200" />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Data start</label>
          <input type="date" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Data finalizare</label>
          <input type="date" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>GA4 Property ID</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.gaPropertyId} onChange={(e) => set("gaPropertyId", e.target.value)} placeholder="properties/123456789" />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>GA4 Measurement ID</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.gaMeasurementId} onChange={(e) => set("gaMeasurementId", e.target.value)} placeholder="G-XXXXXXXXXX" />
        </div>
      </div>

      <div
        className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] md:static border-t md:border-t-0 pt-3 md:pt-0 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 z-10"
        style={{ background: "#fff", borderColor: "var(--color-border)" }}
      >
        <button
          type="submit" disabled={loading}
          className="flex items-center justify-center gap-2 px-5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60 w-full md:w-auto"
          style={{ background: saved ? "#10B981" : "var(--color-gold)", color: saved ? "white" : "#0E1D33", minHeight: 44 }}
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {saved ? "Salvat!" : loading ? "Se salvează..." : "Salvează modificările"}
        </button>
      </div>
    </form>
  );
}
