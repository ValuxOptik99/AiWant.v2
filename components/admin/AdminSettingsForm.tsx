"use client";

import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { LIGHT_INPUT_CLASS, LIGHT_INPUT_STYLE } from "@/components/dashboard/form-styles";

type Admin = { id: string; name: string; email: string; phone: string | null };

const labelClass = "block text-xs font-semibold uppercase tracking-wider mb-1.5";

export default function AdminSettingsForm({ admin }: { admin: Admin }) {
  const [profile, setProfile] = useState({ name: admin.name, email: admin.email, phone: admin.phone || "" });
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);
    setProfileMsg(null);
    const res = await fetch("/api/portal/settings/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    setLoadingProfile(false);
    setProfileMsg(res.ok ? { type: "success", text: "Profil actualizat cu succes." } : { type: "error", text: "Eroare la salvare." });
  };

  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.next !== password.confirm) {
      setPasswordMsg({ type: "error", text: "Parolele nu coincid." });
      return;
    }
    setLoadingPassword(true);
    setPasswordMsg(null);
    const res = await fetch("/api/portal/settings/password", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: password.current, newPassword: password.next }),
    });
    setLoadingPassword(false);
    if (res.ok) {
      setPasswordMsg({ type: "success", text: "Parola a fost schimbată." });
      setPassword({ current: "", next: "", confirm: "" });
    } else {
      const data = await res.json();
      setPasswordMsg({ type: "error", text: data.error || "Eroare la schimbarea parolei." });
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={saveProfile} className="p-4 sm:p-6 rounded-xl space-y-4" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
        <h2 className="text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>Informații profil</h2>
        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Nume complet</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} required />
        </div>
        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Email</label>
          <input type="email" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} required />
        </div>
        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Telefon</label>
          <input className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} />
        </div>
        {profileMsg && (
          <p className="text-sm" style={{ color: profileMsg.type === "success" ? "#10B981" : "#EF4444" }}>{profileMsg.text}</p>
        )}
        <button type="submit" disabled={loadingProfile} className="flex items-center justify-center gap-2 px-5 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60 w-full sm:w-auto" style={{ background: "var(--color-gold)", color: "#0E1D33", minHeight: 44 }}>
          {loadingProfile ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {loadingProfile ? "Se salvează..." : "Salvează"}
        </button>
      </form>

      <form onSubmit={savePassword} className="p-4 sm:p-6 rounded-xl space-y-4" style={{ background: "#fff", border: "1px solid var(--color-border-warm)" }}>
        <h2 className="text-base font-semibold" style={{ color: "var(--color-text-primary)" }}>Schimbă parola</h2>
        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Parola curentă</label>
          <input type="password" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={password.current} onChange={(e) => setPassword((p) => ({ ...p, current: e.target.value }))} required />
        </div>
        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Parola nouă</label>
          <input type="password" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={password.next} onChange={(e) => setPassword((p) => ({ ...p, next: e.target.value }))} required minLength={8} />
        </div>
        <div>
          <label className={labelClass} style={{ color: "var(--color-text-secondary)" }}>Confirmare parolă nouă</label>
          <input type="password" className={LIGHT_INPUT_CLASS} style={LIGHT_INPUT_STYLE} value={password.confirm} onChange={(e) => setPassword((p) => ({ ...p, confirm: e.target.value }))} required />
        </div>
        {passwordMsg && (
          <p className="text-sm" style={{ color: passwordMsg.type === "success" ? "#10B981" : "#EF4444" }}>{passwordMsg.text}</p>
        )}
        <button type="submit" disabled={loadingPassword} className="flex items-center justify-center gap-2 px-5 rounded-xl text-sm font-semibold hover:opacity-90 disabled:opacity-60 w-full sm:w-auto" style={{ background: "var(--color-gold)", color: "#0E1D33", minHeight: 44 }}>
          {loadingPassword ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {loadingPassword ? "Se salvează..." : "Schimbă parola"}
        </button>
      </form>
    </div>
  );
}
