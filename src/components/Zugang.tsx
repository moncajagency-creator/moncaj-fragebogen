"use client";
import { useState } from "react";
import { Auge } from "./Auge";

/** Passwortfeld für den Fragebogen (gleicher Ablauf wie bisher: /api/login -> /fragebogen). */
export function Zugang({ autoFocus = false }: { autoFocus?: boolean }) {
  const [pw, setPw] = useState("");
  const [fehler, setFehler] = useState("");
  const [laeuft, setLaeuft] = useState(false);
  const [zeigen, setZeigen] = useState(false);
  async function senden(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.trim() || laeuft) return;
    setLaeuft(true); setFehler("");
    const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ passwort: pw }) }).catch(() => null);
    if (r?.ok) { window.location.assign("/fragebogen"); return; }
    setLaeuft(false);
    setFehler(r?.status === 429 ? "Zu viele Versuche. Bitte versuche es später noch einmal." : "Bitte überprüfe dein Passwort.");
  }
  return (
    <form onSubmit={senden} className="w-full">
      <label htmlFor="pw" className="sr-only">Passwort</label>
      <div className="relative">
        <input id="pw" type={zeigen ? "text" : "password"} autoComplete="current-password" autoFocus={autoFocus} value={pw} onChange={(e) => setPw(e.target.value)}
          placeholder="Passwort eingeben"
          className="h-14 w-full rounded-full border border-white/15 bg-white/[.04] pl-6 pr-28 text-base text-white placeholder:text-white/40 backdrop-blur transition focus:border-flieder focus:outline-none" />
        <Auge sichtbar={zeigen} umschalten={() => setZeigen((v) => !v)} className="right-14" />
        <button type="submit" aria-label="Weiter" disabled={laeuft}
          className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-violett text-white transition hover:bg-[#7258e6] disabled:opacity-60">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div>
      <p role="alert" className="mt-3 min-h-6 text-sm text-[#ff9b9b]">{fehler}</p>
    </form>
  );
}
