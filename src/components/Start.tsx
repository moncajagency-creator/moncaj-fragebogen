"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function Start({ name, aktiv, fehler: fehlerStart }: { name?: string; aktiv: boolean; fehler?: boolean }) {
  const [pw, setPw] = useState("");
  const [fehler, setFehler] = useState<string>(fehlerStart ? "Bitte überprüfe dein Passwort." : "");
  const [laeuft, setLaeuft] = useState(false);
  const router = useRouter();
  async function senden(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.trim() || laeuft) return;
    setLaeuft(true); setFehler("");
    const r = await fetch("/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ passwort: pw }) }).catch(() => null);
    if (r?.ok) { router.push("/fragebogen"); return; }
    setLaeuft(false);
    setFehler(r?.status === 429 ? "Zu viele Versuche. Bitte versuche es später noch einmal." : "Bitte überprüfe dein Passwort.");
  }
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md text-center">
        <img src="/logo.svg" alt="MONCAJ Agency" className="mx-auto mb-14 h-12 w-auto" />
        <h1 className="text-3xl font-light tracking-tight sm:text-4xl">Herzlich willkommen</h1>
        {name && <p className="mt-2 text-4xl font-semibold tracking-tight text-flieder sm:text-5xl">{name}</p>}
          <form className="mt-12" onSubmit={senden}>
            <label htmlFor="pw" className="sr-only">Passwort</label>
            <div className="relative">
              <input id="pw" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)}
                placeholder="Passwort eingeben"
                className="h-14 w-full rounded-full border border-white/15 bg-white/[.04] pl-6 pr-16 text-base text-white placeholder:text-white/40 backdrop-blur transition focus:border-flieder focus:outline-none" />
              <button type="submit" aria-label="Weiter" disabled={laeuft}
                className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-full bg-violett text-white transition hover:bg-[#7258e6]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </button>
            </div>
            <p role="alert" className="mt-4 min-h-6 text-sm text-[#ff9b9b]">{fehler}</p>
            {!aktiv && <p className="mt-6 text-xs uppercase tracking-[.35em] text-flieder/80">Coming Soon</p>}
          </form>
      </motion.div>
      <p className="fixed bottom-6 left-0 right-0 text-center text-xs tracking-[.3em] text-white/30">BEYOND CREATIVITY.</p>
    </main>
  );
}
