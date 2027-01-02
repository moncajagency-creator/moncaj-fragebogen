import { Kopf, Schloss } from "../components/Kopf";
import { Sozial } from "@/components/Sozial";
import { Fuss } from "../components/Fuss";
import { Einblenden } from "../components/Einblenden";
import { BEREICHE, KONTAKT } from "@/lib/seite";

const LEISTUNGEN = [
  { titel: "Short-Form Content", punkte: ["Clips für TikTok, Reels und Shorts", "Aus Drehs, Livestreams und Interviews", "Hook, Untertitel, Format je Plattform"], icon: "M4 5h16v14H4zM10 9l5 3-5 3z" },
  { titel: "Dreh & Schnitt", punkte: ["Drehtage planen und begleiten", "Professioneller Videoschnitt", "Sound, Farbe, Tempo"], icon: "M3 7h12v10H3zM15 10l6-3v10l-6-3" },
  { titel: "Content-Strategie", punkte: ["Themen und Formate, die zu dir passen", "Redaktionsplan mit festen Terminen", "Wöchentliches Feedback"], icon: "M4 19V9M10 19V5M16 19v-7M22 19H2" },
  { titel: "Personal Branding & Design", punkte: ["Klares Profil und Auftritt", "Profilbilder, Banner, Vorlagen", "Einheitlicher Look über alle Kanäle"], icon: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" },
  { titel: "Creator & Account-Management", punkte: ["Kanäle betreuen und veröffentlichen", "Zahlen auswerten, Plan anpassen", "Ein fester Ansprechpartner"], icon: "M16 11a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0M12 7v0" },
  { titel: "Kooperationen", punkte: ["Passende Marken finden", "Anfragen und Absprachen begleiten", "Werbung sauber kennzeichnen"], icon: "M8 12l3 3 5-6M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z" },
];

const ABLAUF = [
  { titel: "Kennenlernen", text: "Erstgespräch: Wer bist du, wo willst du hin?" },
  { titel: "Fragebogen", text: "Du füllst deinen persönlichen Fragebogen online aus." },
  { titel: "Konzept & Plan", text: "Wir legen Themen, Formate und den Redaktionsplan fest." },
  { titel: "Dreh & Schnitt", text: "Wir drehen, schneiden und bereiten alles vor." },
  { titel: "Auswerten", text: "Zahlen, Feedback jeden Sonntag, Konzept-Meeting pro Quartal." },
];

export default function Home() {
  return (
    <>
      <Kopf />
      <main className="flex-1">
        {/* Markenband: Schriftzug groß und mittig unter der Leiste, Licht wie im Banner */}
        <section aria-label="MONCAJ Agency" className="markenband relative isolate overflow-hidden border-b border-white/[.06]">
          <img src="/zeichen-weiss.svg" alt="" aria-hidden className="pointer-events-none absolute -left-24 top-1/2 -z-10 h-[140%] w-auto -translate-y-1/2 opacity-[.035]" />
          <div className="auf mx-auto flex max-w-6xl flex-col items-center px-5 py-14 sm:py-20">
            <img src="/logo.svg" alt="MONCAJ Agency – Beyond Creativity" className="leuchten h-16 w-auto sm:h-24 lg:h-28" />
          </div>
        </section>

        {/* Hero: immer neutral, der Fragebogen hat eine eigene Adresse (/fragebogen) */}
        <section className="relative isolate mx-auto flex max-w-6xl flex-col items-center px-5 pb-20 pt-16 text-center sm:px-8 sm:pb-28 sm:pt-24">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-[30rem] max-w-4xl -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(98,70,216,.22),transparent)] blur-2xl" />
          <div className="auf flex flex-col items-center">
            <p className="rounded-full border border-flieder/25 bg-violett/10 whitespace-nowrap px-4 py-1.5 text-[10px] uppercase tracking-[.18em] text-flieder sm:text-[11px] sm:tracking-[.3em]">Creator- &amp; Social-Media-Agentur</p>
            <h1 className="mt-8 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Wir machen aus Talent <span className="bg-gradient-to-r from-flieder to-violett bg-clip-text text-transparent">sichtbaren Content.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-relaxed text-white/65 sm:text-lg">
              Strategie, Dreh, Schnitt und Betreuung aus einer Hand, für Creator, Influencer und Unternehmen.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a href="#leistungen" className="rounded-full bg-violett px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#7258e6]">Was wir machen</a>
              <a href={`mailto:${KONTAKT}`} className="rounded-full border border-white/15 bg-white/[.04] px-7 py-3.5 text-sm font-semibold text-white transition hover:border-flieder/60">Kontakt aufnehmen</a>
            </div>
          </div>
        </section>

        <Trenner />

        <Abschnitt id="leistungen" marke="Leistungen" titel="Was wir machen">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LEISTUNGEN.map((l) => (
              <article key={l.titel} className="karte group">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violett/20 text-flieder ring-1 ring-flieder/25 transition group-hover:bg-violett/35">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={l.icon} /></svg>
                </span>
                <h3 className="mt-5 text-lg font-semibold">{l.titel}</h3>
                <ul className="mt-3 space-y-2 text-sm text-white/65">
                  {l.punkte.map((p) => <li key={p} className="flex gap-2.5"><span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-flieder" />{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </Abschnitt>

        <Trenner />

        <Abschnitt id="fuer-wen" marke="Für wen" titel="Du hast ein Talent oder eine Idee?">
          <div className="karte flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <p className="text-white/70">Dann melde dich bei uns. Wir treffen uns, hören uns deine Idee und dein Konzept an und arbeiten gemeinsam daran, daraus deinen Erfolg zu machen.</p>
              <a href={`mailto:${KONTAKT}`} className="mt-6 inline-flex rounded-full bg-violett px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#7258e6]">Idee vorstellen</a>
            </div>
            <div className="max-w-sm rounded-2xl border border-flieder/25 bg-violett/10 p-6">
              <p className="text-[11px] uppercase tracking-[.25em] text-flieder">Offen für alle</p>
              <p className="mt-3 text-lg font-semibold leading-snug">Egal, welche Branche oder Tätigkeit.</p>
              <p className="mt-2 text-sm text-white/60">Entscheidend ist dein Talent, nicht deine Reichweite.</p>
            </div>
          </div>
        </Abschnitt>

        <Trenner />

        <Abschnitt id="ablauf" marke="Ablauf" titel="So arbeiten wir zusammen">
          <ol className="grid gap-4 md:grid-cols-5">
            {ABLAUF.map((s, i) => (
              <li key={s.titel} className="karte">
                <span className="text-xs font-semibold tracking-[.25em] text-flieder">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 font-semibold">{s.titel}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/60">{s.text}</p>
              </li>
            ))}
          </ol>
        </Abschnitt>

        <Trenner />

        <Abschnitt id="bereiche" marke="Bereiche" titel="Für Talente und Team">
          <div className="grid gap-4 md:grid-cols-3">
            {BEREICHE.map((b) => (
              <a key={b.href} href={b.href} className="karte group flex flex-col">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">{b.titel}</h3>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-white/30 transition group-hover:translate-x-1 group-hover:text-flieder"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </div>
                <p className="mt-2 flex-1 text-sm text-white/60">{b.text}</p>
                <p className="mt-5 inline-flex items-center gap-2 text-xs uppercase tracking-[.2em] text-flieder/80"><Schloss /> {b.login}</p>
              </a>
            ))}
          </div>
          <div className="karte mt-4 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h3 className="font-semibold">Fragebogen</h3>
              <p className="mt-1 text-sm text-white/60">Du hast ein Passwort von uns bekommen? Hier geht es zu deinem Fragebogen, dort gibst du es ein.</p>
            </div>
            <a href="/fragebogen" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[.04] px-6 py-3 text-sm font-semibold transition hover:border-flieder/60">Zum Fragebogen
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
          </div>
        </Abschnitt>

        <Trenner />

        <Abschnitt id="kontakt" marke="Kontakt" titel="Lass uns sprechen">
          <div className="karte relative grid items-center gap-10 overflow-hidden md:grid-cols-2">
            <img src="/zeichen-weiss.svg" alt="" aria-hidden className="pointer-events-none absolute -bottom-16 -right-10 h-72 w-auto opacity-[.04]" />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(40rem_20rem_at_20%_120%,rgba(98,70,216,.30),transparent_70%)]" />
            <div className="relative text-center md:text-left">
              <p className="mx-auto max-w-md text-white/65 md:mx-0">Du willst mit uns arbeiten oder hast eine Frage? Schreib uns, wir melden uns persönlich.</p>
              <a href={`mailto:${KONTAKT}`} className="mt-8 inline-flex items-center gap-3 rounded-full bg-violett px-7 py-3.5 text-sm font-semibold transition hover:bg-[#7258e6]">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                {KONTAKT}
              </a>
              <p className="mt-8 text-xs uppercase tracking-[.25em] text-white/40">Folge uns</p>
              <div className="mt-3"><Sozial gross /></div>
            </div>
            <div className="relative mx-auto w-full max-w-sm [perspective:1200px]">
              <img src="/visitenkarte.webp" alt="Visitenkarte MONCAJ Agency" width={1000} height={647} loading="lazy"
                className="karte-3d w-full rounded-2xl shadow-[0_30px_80px_-20px_rgba(98,70,216,.55)] ring-1 ring-white/10" />
            </div>
          </div>
        </Abschnitt>
      </main>
      <Fuss />
    </>
  );
}

function Abschnitt({ id, marke, titel, children }: { id: string; marke: string; titel: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
      <Einblenden>
        <p className="text-[11px] uppercase tracking-[.3em] text-flieder">{marke}</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">{titel}</h2>
      </Einblenden>
      <Einblenden className="mt-10">{children}</Einblenden>
    </section>
  );
}

/** Trenner im Stil des Zeichens: Linien mit dem Diagonalschnitt des M, in der Mitte das Zeichen. */
function Trenner() {
  return (
    <div aria-hidden className="mx-auto flex max-w-6xl items-center gap-5 px-5 sm:px-8">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-white/10 to-flieder/40" />
      <span className="h-px w-8 -rotate-[24deg] bg-flieder/60" />
      <img src="/zeichen.svg" alt="" className="h-7 w-auto opacity-70" />
      <span className="h-px w-8 -rotate-[24deg] bg-flieder/60" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-white/10 to-flieder/40" />
    </div>
  );
}
