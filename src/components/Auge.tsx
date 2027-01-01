"use client";

/** Auge-Knopf zum Ein- und Ausblenden eines Passworts (sitzt rechts im Feld). */
export function Auge({ sichtbar, umschalten, className = "right-2" }: { sichtbar: boolean; umschalten: () => void; className?: string }) {
  return (
    <button type="button" onClick={umschalten} aria-label={sichtbar ? "Passwort verbergen" : "Passwort anzeigen"} aria-pressed={sichtbar}
      className={`absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-white/55 transition hover:bg-white/[.06] hover:text-white ${className}`}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {sichtbar
          ? <path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />
          : <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>}
      </svg>
    </button>
  );
}
