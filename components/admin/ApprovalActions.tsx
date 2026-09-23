"use client";

import { useState } from "react";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

export default function ApprovalActions({ userId, fullWidth }: { userId: string; fullWidth?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const act = async (action: "approve" | "reject") => {
    setLoading(action);
    setError(null);
    try {
      const res = await fetch("/api/admin/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, action }),
      });
      if (!res.ok) {
        setError("Acțiunea a eșuat. Încearcă din nou.");
        return;
      }
      router.refresh();
    } catch {
      setError("Acțiunea a eșuat. Încearcă din nou.");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className={`flex flex-col gap-1.5 ${fullWidth ? "w-full sm:w-auto items-stretch sm:items-end" : "items-end"}`}>
      <div className={`flex items-center gap-2 ${fullWidth ? "w-full sm:w-auto" : ""}`}>
        <button
          onClick={() => act("approve")}
          disabled={!!loading}
          className={`flex items-center justify-center gap-1.5 text-xs font-semibold px-3 rounded-lg ${fullWidth ? "flex-1 sm:flex-none" : ""}`}
          style={{ background: "rgba(16,185,129,0.1)", color: "#10B981", minHeight: 44 }}
        >
          {loading === "approve" ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle size={12} />} Aprobă
        </button>
        <button
          onClick={() => act("reject")}
          disabled={!!loading}
          className={`flex items-center justify-center gap-1.5 text-xs font-semibold px-3 rounded-lg ${fullWidth ? "flex-1 sm:flex-none" : ""}`}
          style={{ background: "rgba(239,68,68,0.1)", color: "#EF4444", minHeight: 44 }}
        >
          {loading === "reject" ? <Loader2 size={12} className="animate-spin" /> : <XCircle size={12} />} Respinge
        </button>
      </div>
      {error && <p className="text-xs" style={{ color: "#EF4444" }}>{error}</p>}
    </div>
  );
}
