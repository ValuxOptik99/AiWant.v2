"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Loader2 } from "lucide-react";

export default function DeleteBlogPostButton({
  postId,
  postTitle,
}: {
  postId: string;
  postTitle: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/blog/${postId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      router.refresh();
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  };

  if (confirming) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex items-center justify-center gap-1 text-xs px-2.5 rounded-lg font-semibold transition-all"
          style={{ background: "rgba(239,68,68,0.15)", color: "#EF4444", minHeight: 44 }}
        >
          {deleting ? <Loader2 size={11} className="animate-spin" /> : null}
          Confirmă
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="flex items-center justify-center text-xs px-2.5 rounded-lg transition-all"
          style={{ color: "var(--color-text-secondary)", border: "1px solid var(--color-border)", minHeight: 44 }}
        >
          Anulează
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      title={`Șterge "${postTitle}"`}
      aria-label={`Șterge "${postTitle}"`}
      className="flex-shrink-0 rounded-lg flex items-center justify-center transition-all hover:bg-red-100"
      style={{ width: 44, height: 44, background: "rgba(239,68,68,0.08)", color: "#EF4444" }}
    >
      <Trash2 size={16} />
    </button>
  );
}
