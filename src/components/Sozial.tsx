import { SOZIAL } from "@/lib/seite";

const SYMBOL: Record<string, React.ReactNode> = {
  Instagram: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  TikTok: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16.6 2h-3.3v13.2a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.3 6.3 0 1 0 5.3 6.2V8.6a7.7 7.7 0 0 0 4.4 1.4V6.7a4.4 4.4 0 0 1-4.4-4.4z" />
    </svg>
  ),
};

/** Links zu unseren Profilen. Nur einfache Links, nichts eingebettet. */
export function Sozial({ gross = false }: { gross?: boolean }) {
  return (
    <div className={`flex flex-wrap gap-3 ${gross ? "justify-center md:justify-start" : ""}`}>
      {SOZIAL.map((s) => (
        <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.name}: ${s.handle}`}
          className={gross
            ? "inline-flex min-h-12 items-center gap-2.5 rounded-full border border-white/15 bg-white/[.04] px-5 text-sm font-medium transition hover:border-flieder/60 hover:bg-white/[.08]"
            : "flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-flieder/60 hover:text-white"}>
          {SYMBOL[s.name]}
          {gross && <span>{s.name}</span>}
        </a>
      ))}
    </div>
  );
}
