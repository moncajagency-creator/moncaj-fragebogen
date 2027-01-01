import { Kopf } from "./Kopf";
import { Fuss } from "./Fuss";

export function Rechtsseite({ titel, stand, children }: { titel: string; stand: string; children: React.ReactNode }) {
  return (
    <>
      <Kopf />
      <main className="flex-1">
        <article className="recht mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-24">
          <p className="text-[11px] uppercase tracking-[.3em] text-flieder">Rechtliches</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">{titel}</h1>
          <p className="!mt-3 !text-xs !text-white/40">Stand: {stand}</p>
          {children}
        </article>
      </main>
      <Fuss />
    </>
  );
}
