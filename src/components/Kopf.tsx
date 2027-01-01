"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ADMIN_LINKS } from "@/lib/seite";

const ANKER = [
  { href: "/#leistungen", titel: "Leistungen" },
  { href: "/#ablauf", titel: "Ablauf" },
  { href: "/#kontakt", titel: "Kontakt" },
];

const link = "rounded-full px-3.5 py-2 text-sm text-white/70 transition hover:bg-white/[.06] hover:text-white";

export function Kopf() {
  const [offen, setOffen] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [gescrollt, setGescrollt] = useState(false);

  useEffect(() => {
    const s = () => setGescrollt(window.scrollY > 8);
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { setOffen(false); setAdmin(false); } };
    window.addEventListener("scroll", s, { passive: true });
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("scroll", s); window.removeEventListener("keydown", k); };
  }, []);
  useEffect(() => { document.body.style.overflow = offen ? "hidden" : ""; }, [offen]);

  return (
    <header className={`sticky top-0 z-40 transition-colors ${gescrollt || offen ? "border-b border-white/[.07] bg-nacht/80 backdrop-blur-xl" : "border-b border-transparent"}`}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:h-20 sm:px-8">
        <Link href="/" aria-label="MONCAJ Agency, Startseite" className="shrink-0">
          <img src="/zeichen.svg" alt="MONCAJ Agency" className="h-10 w-auto sm:h-11" />
        </Link>

        <nav aria-label="Hauptmenü" className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={link}>Start</Link>
          {ANKER.map((a) => <Link key={a.href} href={a.href} className={link}>{a.titel}</Link>)}
          <span className="mx-2 h-5 w-px bg-white/15" aria-hidden />
          <a href="/analyse" className={link}>Analyse</a>
          <a href="/analyse#kalender" className={link}>Kalender</a>
          <a href="/fragebogen" className={link}>Fragebogen</a>
          <div className="relative" onMouseLeave={() => setAdmin(false)}>
            <button type="button" aria-expanded={admin} aria-haspopup="true" onClick={() => setAdmin((v) => !v)} onMouseEnter={() => setAdmin(true)}
              className="ml-1 inline-flex items-center gap-2 rounded-full border border-flieder/30 bg-violett/15 px-4 py-2 text-sm font-medium text-white transition hover:border-flieder/60 hover:bg-violett/30">
              <Schloss /> Admin
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className={`transition ${admin ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
            </button>
            {admin && (
              <div className="absolute right-0 top-full pt-2">
                <div className="w-60 overflow-hidden rounded-2xl border border-white/10 bg-tief/95 p-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl">
                  {ADMIN_LINKS.map((a) => (
                    <a key={a.href} href={a.href} className="block rounded-xl px-4 py-3 text-sm text-white/80 transition hover:bg-white/[.06] hover:text-white">{a.titel}</a>
                  ))}
                  <p className="px-4 pb-2 pt-1 text-[11px] uppercase tracking-[.2em] text-white/35">Nur mit Login</p>
                </div>
              </div>
            )}
          </div>
        </nav>

        <button type="button" onClick={() => setOffen((v) => !v)} aria-expanded={offen} aria-controls="menue" aria-label={offen ? "Menü schließen" : "Menü öffnen"}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/[.04] lg:hidden">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {offen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {offen && (
        <nav id="menue" aria-label="Menü" className="h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/[.07] bg-nacht px-5 pb-10 pt-4 lg:hidden">
          <Gruppe titel="Agentur">
            <Zeile href="/" titel="Start" zu={() => setOffen(false)} />
            {ANKER.map((a) => <Zeile key={a.href} {...a} zu={() => setOffen(false)} />)}
          </Gruppe>
          <Gruppe titel="Für Talente">
            <Zeile href="/analyse" titel="Analyse" zu={() => setOffen(false)} />
            <Zeile href="/analyse#kalender" titel="Kalender" zu={() => setOffen(false)} />
            <Zeile href="/fragebogen" titel="Fragebogen" zu={() => setOffen(false)} />
          </Gruppe>
          <Gruppe titel="Admin · nur mit Login">
            {ADMIN_LINKS.map((a) => <Zeile key={a.href} {...a} zu={() => setOffen(false)} />)}
          </Gruppe>
        </nav>
      )}
    </header>
  );
}

function Gruppe({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 first:mt-2">
      <p className="px-2 pb-2 text-[11px] uppercase tracking-[.25em] text-flieder/70">{titel}</p>
      <div className="divide-y divide-white/[.06] rounded-2xl border border-white/[.08] bg-white/[.02]">{children}</div>
    </div>
  );
}

function Zeile({ href, titel, zu }: { href: string; titel: string; zu: () => void }) {
  return (
    <a href={href} onClick={zu} className="flex items-center justify-between px-4 py-4 text-base text-white/85">
      {titel}
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-white/30"><path d="M9 6l6 6-6 6" /></svg>
    </a>
  );
}

export function Schloss({ className = "" }: { className?: string }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden>
      <rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
