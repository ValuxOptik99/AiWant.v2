"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { LIGHT_INPUT_CLASS, LIGHT_INPUT_STYLE } from "@/components/dashboard/form-styles";

type Client = { id: string; name: string; company: string | null; email: string };

const STATUS_OPTIONS = [
  { value: "DISCOVERY", label: "Discovery" },
  { value: "IN_PROGRESS", label: "În progres" },
  { value: "REVIEW", label: "Review" },
  { value: "COMPLETED", label: "Finalizat" },
  { value: "MAINTENANCE", label: "Mentenanță" },
  { value: "PAUSED", label: "Pauzat" },
];

const labelClass = "block text-xs font-semibold uppercase tracking-wider mb-1.5";

export default function NewProjectForm({ clients }: { clients: Client[] }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    clientId: clients[0]?.id || "",
    description: "",
    status: "DISCOVERY",
    domain: "",
    totalValue: "",
    monthlyFee: "20",
    startDate: new Date().toISOString().slice(0, 10),
    gaPropertyId: "",
    gaMeasurementId: "",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/admin/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        totalValue: form.totalValue ? parseFloat(form.totalValue) : undefined,
        monthlyFee: form.monthlyFee ? parseFloat(form.monthlyFee) : undefined,
        startDate: form.startDate || undefined,
      }),
    });

    if (res.ok) {
      const project = await res.json();
      router.push(`/admin/projects/${project.id}`);
    } else {
      const data = await res.json();
      setError(data.error || "Eroare la creare proiect.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 sm:p-6 rounded-xl space-y-5" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Nume proiect *</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.name} onChange={(e) => set("name", e.target.value)} required placeholder="Website + Automatizări" />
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
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Status</label>
          <select className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.status} onChange={(e) => set("status", e.target.value)}>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Descriere</label>
          <textarea className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Domeniu</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.domain} onChange={(e) => set("domain", e.target.value)} placeholder="client.ro" />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Data start</label>
          <input type="date" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Valoare totală (€)</label>
          <input type="number" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.totalValue} onChange={(e) => set("totalValue", e.target.value)} placeholder="5000" />
        </div>

        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Abonament lunar (€)</label>
          <input type="number" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={form.monthlyFee} onChange={(e) => set("monthlyFee", e.target.value)} placeholder="200" />
        </div>

        <div className="sm:col-span-2 p-3 rounded-xl text-xs" style={{ background: "rgba(212,168,67,0.08)", border: "1px solid rgba(212,168,67,0.25)", color: "var(--color-gold-dark)" }}>
          Sfat ofertare: prezintă întâi valoarea totală a proiectului, apoi costul lunar de hosting ca procent (ex: «doar 1,5% din investiție»). Prima cifră văzută devine etalonul.
        </div>
      </div>

      {error && <p className="text-sm" style={{ color: "#EF4444" }}>{error}</p>}

      <div
        className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] md:static border-t md:border-t-0 pt-3 md:pt-0 -mx-4 px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 z-10"
        style={{ background: "#fff", borderColor: "var(--color-border)" }}
      >
        <button
          type="submit" disabled={loading}
          className="flex items-center justify-center gap-2 px-5 rounded-xl text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-60 w-full md:w-auto"
          style={{ background: "var(--color-gold)", color: "#0E1D33", minHeight: 44 }}
        >
          {loading ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
          {loading ? "Se creează..." : "Creează proiect"}
        </button>
      </div>
    </form>
  );
}
