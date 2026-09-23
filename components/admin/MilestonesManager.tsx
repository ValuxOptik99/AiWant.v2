"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Loader2, Check, Trash2, Lightbulb } from "lucide-react";
import { LIGHT_INPUT_CLASS, LIGHT_INPUT_STYLE } from "@/components/dashboard/form-styles";

type Milestone = {
  id: string;
  title: string;
  description: string | null;
  completed: boolean;
  completedAt: Date | null;
  dueDate: Date | null;
  order: number;
};

export default function MilestonesManager({ projectId, initialMilestones }: { projectId: string; initialMilestones: Milestone[] }) {
  const router = useRouter();
  const [milestones, setMilestones] = useState(initialMilestones);
  const [loading, setLoading] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [newForm, setNewForm] = useState({ title: "", description: "", dueDate: "" });

  const addMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading("add");
    const res = await fetch(`/api/admin/projects/${projectId}/milestones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newForm, order: milestones.length }),
    });
    const created = await res.json();
    setMilestones((m) => [...m, created]);
    setNewForm({ title: "", description: "", dueDate: "" });
    setShowForm(false);
    setLoading(null);
    router.refresh();
  };

  const toggleComplete = async (id: string, completed: boolean) => {
    setLoading(id);
    await fetch(`/api/admin/projects/${projectId}/milestones/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !completed }),
    });
    setMilestones((m) => m.map((ms) => ms.id === id ? { ...ms, completed: !completed, completedAt: !completed ? new Date() : null } : ms));
    setLoading(null);
  };

  const deleteMilestone = async (id: string) => {
    if (!confirm("Ștergi acest milestone?")) return;
    setLoading(`del-${id}`);
    await fetch(`/api/admin/projects/${projectId}/milestones/${id}`, { method: "DELETE" });
    setMilestones((m) => m.filter((ms) => ms.id !== id));
    setLoading(null);
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {milestones.length === 0 && (
        <div className="flex items-start gap-3 p-4 rounded-xl text-sm" style={{ background: "rgba(212,168,67,0.08)", border: "1px solid rgba(212,168,67,0.25)", color: "var(--color-gold-dark)" }}>
          <Lightbulb size={16} className="flex-shrink-0 mt-0.5" />
          <p>
            Sfat: adaugă prima etapă ca fiind deja finalizată (ex: «Contract semnat» sau «Discuție inițială»). Clienții care văd progres de la început rămân mai implicați.
          </p>
        </div>
      )}
      <div className="space-y-3">
        {milestones.map((ms) => (
          <div
            key={ms.id}
            className="flex items-start gap-3 p-4 rounded-xl"
            style={{ background: "#fff", border: `1px solid ${ms.completed ? "rgba(16,185,129,0.3)" : "var(--color-border-warm)"}` }}
          >
            <button
              onClick={() => toggleComplete(ms.id, ms.completed)}
              disabled={loading === ms.id}
              aria-label={ms.completed ? "Marchează ca neterminat" : "Marchează ca finalizat"}
              className="flex items-center justify-center flex-shrink-0"
              style={{ width: 44, height: 44, marginTop: -12, marginLeft: -12 }}
            >
              <span
                className="w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all"
                style={{
                  borderColor: ms.completed ? "#10B981" : "var(--color-border)",
                  background: ms.completed ? "#10B981" : "transparent",
                }}
              >
                {loading === ms.id ? (
                  <Loader2 size={10} className="animate-spin text-white" />
                ) : ms.completed ? (
                  <Check size={10} className="text-white" />
                ) : null}
              </span>
            </button>
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-semibold"
                style={{ color: ms.completed ? "var(--color-text-secondary)" : "var(--color-text-primary)", textDecoration: ms.completed ? "line-through" : "none" }}
              >
                {ms.title}
              </p>
              {ms.description && <p className="text-xs mt-0.5" style={{ color: "var(--color-text-secondary)" }}>{ms.description}</p>}
              {ms.dueDate && (
                <p className="text-xs mt-1" style={{ color: "var(--color-text-secondary)" }}>
                  Termen: {new Date(ms.dueDate).toLocaleDateString("ro-RO")}
                </p>
              )}
            </div>
            <button
              onClick={() => deleteMilestone(ms.id)}
              disabled={loading === `del-${ms.id}`}
              aria-label="Șterge etapa"
              className="flex items-center justify-center transition-colors flex-shrink-0 hover:text-red-500"
              style={{ width: 44, height: 44, marginTop: -12, marginRight: -12, color: "var(--color-text-secondary)" }}
            >
              {loading === `del-${ms.id}` ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
            </button>
          </div>
        ))}

        {milestones.length === 0 && !showForm && (
          <div className="py-10 text-center text-sm rounded-xl" style={{ border: "1px dashed var(--color-border)", color: "var(--color-text-secondary)" }}>
            Niciun milestone adăugat.
          </div>
        )}
      </div>

      {showForm ? (
        <form onSubmit={addMilestone} className="p-4 sm:p-5 rounded-xl space-y-3" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
          <input
            className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} placeholder="Titlu milestone *" required
            value={newForm.title} onChange={(e) => setNewForm((f) => ({ ...f, title: e.target.value }))}
          />
          <input
            className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} placeholder="Descriere (opțional)"
            value={newForm.description} onChange={(e) => setNewForm((f) => ({ ...f, description: e.target.value }))}
          />
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
            <span className="text-xs whitespace-nowrap" style={{ color: "var(--color-text-secondary)" }}>Termen:</span>
            <input
              type="date" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE}
              value={newForm.dueDate} onChange={(e) => setNewForm((f) => ({ ...f, dueDate: e.target.value }))}
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="submit" disabled={loading === "add"}
              className="flex items-center justify-center gap-1.5 px-4 rounded-xl text-sm font-semibold w-full sm:w-auto"
              style={{ background: "var(--color-gold)", color: "#0E1D33", minHeight: 44 }}
            >
              {loading === "add" ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
              Adaugă
            </button>
            <button
              type="button" onClick={() => setShowForm(false)}
              className="flex items-center justify-center px-4 rounded-xl text-sm font-semibold transition-colors hover:opacity-80 w-full sm:w-auto"
              style={{ color: "var(--color-text-secondary)", minHeight: 44 }}
            >
              Anulează
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 rounded-xl text-sm font-semibold w-full justify-center transition-all hover:opacity-80"
          style={{ background: "rgba(212,168,67,0.1)", color: "var(--color-gold)", border: "1px dashed rgba(212,168,67,0.4)", minHeight: 44 }}
        >
          <Plus size={15} />
          Adaugă milestone
        </button>
      )}
    </div>
  );
}
