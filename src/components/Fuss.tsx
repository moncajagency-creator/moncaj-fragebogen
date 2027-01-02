import { KONTAKT } from "@/lib/seite";
import { Sozial } from "./Sozial";

export function Fuss() {
  return (
    <footer className="border-t border-white/[.07]">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div>
          <img src="/logo.svg" alt="MONCAJ Agency" className="h-7 w-auto" />
          <p className="mt-4 text-xs tracking-[.3em] text-white/40">BEYOND CREATIVITY.</p>
          <div className="mt-5"><Sozial /></div>
        </div>
        <nav aria-label="Rechtliches" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/55">
          <a href={`mailto:${KONTAKT}`} className="hover:text-white">{KONTAKT}</a>
          <a href="/datenschutz" className="hover:text-white">Datenschutz</a>
          <span className="text-white/30">© {new Date().getFullYear()} MONCAJ Agency</span>
        </nav>
      </div>
    </footer>
  );
}
