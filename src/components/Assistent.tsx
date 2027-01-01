"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { FrageMitBlock, Lesen } from "@/lib/fragen";
import { Fertig } from "./Fertig";
import { leer, pruefeAntwort, type Wert } from "@/lib/pruefung";

export function Assistent({ name, lauf, fragen: FRAGEN, lesen, w3f }: { name: string; lauf: string; fragen: FrageMitBlock[]; lesen?: Lesen | null; w3f: string }) {
  const speicher = `moncaj-${lauf}`;
  const [a, setA] = useState<Record<string, Wert>>({});
  const [i, setI] = useState(0);
  const [gelesen, setGelesen] = useState(!lesen);
  const [hinweis, setHinweis] = useState("");
  const [status, setStatus] = useState<"" | "sendet" | "fertig" | "fehler">("");
  const gesamt = FRAGEN.length;
  const uebersicht = i === gesamt;

  useEffect(() => {
    try { const s = sessionStorage.getItem(speicher); if (s) { const o = JSON.parse(s); setA(o.a ?? {}); setI(o.i ?? 0); if (o.g) setGelesen(true); } } catch {}
  }, [speicher]);
  useEffect(() => { try { sessionStorage.setItem(speicher, JSON.stringify({ a, i, g: gelesen })); } catch {} }, [a, i, gelesen, speicher]);

  const f = FRAGEN[i];
  const setze = (v: Wert) => { setA((x) => ({ ...x, [f.id]: v })); setHinweis(""); };

  function pruefe(idx: number) {
    const q = FRAGEN[idx];
    return pruefeAntwort(q, a[q.id]);
  }
  function weiter() { const h = pruefe(i); if (h) { setHinweis(h); return; } setHinweis(""); setI(i + 1); }
  function zurueck() { setHinweis(""); if (i === 0 && lesen) { setGelesen(false); return; } setI(Math.max(0, i - 1)); }

  async function absenden() {
    for (let k = 0; k < gesamt; k++) { const h = pruefe(k); if (h) { setI(k); setHinweis(h); return; } }
    setStatus("sendet");
    const r = await fetch("/api/absenden", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(a) }).catch(() => null);
    if (!r?.ok) { setStatus("fehler"); return; }
    try { sessionStorage.removeItem(speicher); } catch {}
    // Nur eine Meldung, keine Antworten
    if (w3f) fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({ access_key: w3f, subject: `Fragebogen abgegeben – ${name}`, from_name: "MONCAJ Fragebogen", message: `${name} hat den Fragebogen abgegeben. Die Antworten liegen in der Datenbank. Das Passwort ist gesperrt, die Startseite ist wieder neutral.` }) }).catch(() => {});
    setStatus("fertig");
  }

  const zeilen = useMemo(() => FRAGEN.map((q, k) => ({ q, k, v: a[q.id] })), [a, FRAGEN]);
  if (status === "fertig") return <Fertig name={name} />;
  if (lesen && !gelesen) return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between">
        <img src="/zeichen.svg" alt="MONCAJ Agency" className="h-8 w-8" />
        <span className="text-sm text-white/60">Zum Lesen</span>
      </header>
      <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-14 w-full max-w-2xl flex-1">
        <p className="text-sm uppercase tracking-[.3em] text-flieder">Herzlich willkommen, {name}</p>
        <h2 className="mt-4 text-2xl font-semibold leading-snug sm:text-3xl">{lesen.titel}</h2>
        {lesen.intro && <p className="mt-3 whitespace-pre-wrap text-white/60">{lesen.intro}</p>}
        <div className="mt-10 space-y-8">
          {lesen.abschnitte.map((s, k) => (
            <article key={k} className="rounded-2xl border border-white/10 bg-white/[.03] p-6">
              <h3 className="text-xs font-medium uppercase tracking-[.3em] text-flieder">{s.titel}</h3>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed text-white/85">{s.text}</p>
            </article>
          ))}
        </div>
      </motion.section>
      <footer className="mx-auto mt-10 flex w-full max-w-2xl justify-end pb-4">
        <button onClick={() => { setGelesen(true); window.scrollTo(0, 0); }} className="h-12 rounded-full bg-violett px-8 font-medium transition hover:bg-[#7258e6]">{lesen.weiter ?? "Weiter zum Fragebogen"}</button>
      </footer>
    </main>
  );

  return (
    <main className="flex flex-1 flex-col px-6 py-8">
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between">
        <img src="/zeichen.svg" alt="MONCAJ Agency" className="h-8 w-8" />
        <span className="text-sm text-white/60">{uebersicht ? "Übersicht" : `Frage ${i + 1} von ${gesamt}`}</span>
      </header>
      <div className="mx-auto mt-4 h-1 w-full max-w-2xl overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Fortschritt" aria-valuenow={i} aria-valuemin={0} aria-valuemax={gesamt}>
        <motion.div className="h-full bg-gradient-to-r from-violett to-flieder" animate={{ width: `${(Math.min(i + 1, gesamt) / gesamt) * 100}%` }} transition={{ duration: 0.5 }} />
      </div>

      <AnimatePresence mode="wait">
        {!uebersicht ? (
          <motion.section key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mt-14 w-full max-w-2xl flex-1">
            <p className="text-xs font-medium uppercase tracking-[.3em] text-flieder">{f.block}</p>
            <h2 id="frage" className="mt-4 text-2xl font-semibold leading-snug sm:text-3xl">{f.text}</h2>
            {f.pflicht === false && <p className="mt-2 text-sm text-flieder">Freiwillig. Du kannst diese Frage auch überspringen.</p>}
            {f.hinweis ? <p className="mt-3 text-white/60">{f.hinweis}</p> : (i === 0 || FRAGEN[i - 1].block !== f.block) && <p className="mt-3 text-white/60">{f.intro}</p>}
            <div className="mt-10">
              {(f.typ === "t" || f.typ === "a") && (f.typ === "t" ? (
                <input aria-labelledby="frage" autoFocus type={f.id === "email" ? "email" : f.id === "tel" ? "tel" : "text"} inputMode={f.id === "tel" ? "tel" : undefined}
                  placeholder={f.id === "geburt" ? "TT.MM.JJJJ" : f.id === "tel" ? "0176 12345678" : undefined}
                  value={String(a[f.id] ?? "")} onChange={(e) => setze(f.id === "tel" ? e.target.value.replace(/[^\d+\s\-/()]/g, "") : f.id === "geburt" ? e.target.value.replace(/,/g, ".").replace(/[^\d.]/g, "") : e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && weiter()}
                  className="h-14 w-full rounded-2xl border border-white/15 bg-white/[.04] px-5 text-base focus:border-flieder focus:outline-none" />
              ) : (
                <textarea aria-labelledby="frage" autoFocus rows={5} value={String(a[f.id] ?? "")} onChange={(e) => setze(e.target.value)} maxLength={5000}
                  className="w-full rounded-2xl border border-white/15 bg-white/[.04] px-5 py-4 text-base focus:border-flieder focus:outline-none" />
              ))}
              {f.typ === "m" && (
                <div className="overflow-hidden rounded-2xl border border-white/12" role="table" aria-labelledby="frage">
                  <div role="row" className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-white/10 bg-white/[.04] px-4 py-3 text-xs uppercase tracking-[.2em] text-white/50 sm:px-5">
                    <span role="columnheader">Thema</span>
                    <span role="columnheader" className="flex gap-2">{f.optionen!.map((o) => <span key={o} className="w-24 text-center sm:w-28">{o}</span>)}</span>
                  </div>
                  {f.zeilen!.map((z, k) => {
                    const liste = (a[f.id] as string[]) ?? [];
                    return (
                      <div role="row" key={k} className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-white/5 px-4 py-3 last:border-0 sm:px-5">
                        <span role="cell" className="text-[15px] leading-snug">{z}</span>
                        <span role="cell" className="flex gap-2">
                          {f.optionen!.map((o) => {
                            const an = liste[k] === o;
                            return (
                              <label key={o} className={`flex h-10 w-24 cursor-pointer items-center justify-center rounded-full border text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-flieder sm:w-28 ${an ? "border-flieder bg-violett/30" : "border-white/15 hover:border-white/35"}`}>
                                <input type="radio" name={`${f.id}-${k}`} className="sr-only" checked={an} aria-label={`${z}: ${o}`}
                                  onChange={() => { const n = f.zeilen!.map((_, j) => liste[j] ?? ""); n[k] = o; setze(n); }} />
                                {o}
                              </label>
                            );
                          })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              {(f.typ === "r" || f.typ === "c") && (
                <fieldset className="grid gap-3" aria-labelledby="frage">
                  {f.optionen!.map((o) => {
                    const an = f.typ === "r" ? a[f.id] === o : ((a[f.id] as string[]) ?? []).includes(o);
                    return (
                      <label key={o} className={`flex cursor-pointer items-center gap-4 rounded-2xl border px-5 py-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-flieder ${an ? "border-flieder bg-violett/20" : "border-white/12 bg-white/[.03] hover:border-white/30"}`}>
                        <input type={f.typ === "r" ? "radio" : "checkbox"} name={f.id} className="sr-only" checked={an}
                          onChange={() => f.typ === "r" ? setze(o) : setze(an ? ((a[f.id] as string[]) ?? []).filter((x) => x !== o) : [...(((a[f.id] as string[]) ?? [])), o])} />
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center border ${f.typ === "r" ? "rounded-full" : "rounded-md"} ${an ? "border-flieder" : "border-white/40"}`}>
                          {an && <span className={`h-2.5 w-2.5 bg-flieder ${f.typ === "r" ? "rounded-full" : "rounded-sm"}`} />}
                        </span>
                        <span>{o}</span>
                      </label>
                    );
                  })}
                  {f.typ === "c" && <p className="text-sm text-white/50">Mehrere Antworten möglich.</p>}
                </fieldset>
              )}
              <p role="alert" className="mt-4 min-h-6 text-sm text-[#ff9b9b]">{hinweis}</p>
            </div>
          </motion.section>
        ) : (
          <motion.section key="ue" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-14 w-full max-w-2xl flex-1">
            <h2 className="text-2xl font-semibold sm:text-3xl">Deine Antworten im Überblick</h2>
            <p className="mt-3 text-white/60">Tippe auf eine Antwort, um sie zu ändern.</p>
            <ul className="mt-8 divide-y divide-white/10">
              {zeilen.map(({ q, k, v }) => (
                <li key={q.id}>
                  <button onClick={() => setI(k)} className="w-full py-4 text-left">
                    <span className="block text-sm text-white/50">{q.text}</span>
                    <span className="mt-1 block whitespace-pre-wrap">{leer(v) ? <em className="text-white/30">keine Angabe</em> : q.typ === "m" && Array.isArray(v) ? q.zeilen!.map((z, j) => `${z}: ${v[j] || "–"}`).join("\n") : Array.isArray(v) ? v.join(", ") : v}</span>
                  </button>
                </li>
              ))}
            </ul>
            {status === "fehler" && <p role="alert" className="mt-6 text-[#ff9b9b]">Das Senden hat nicht geklappt. Bitte versuche es noch einmal.</p>}
          </motion.section>
        )}
      </AnimatePresence>

      <footer className="mx-auto mt-10 flex w-full max-w-2xl items-center justify-between pb-4">
        <button onClick={zurueck} disabled={i === 0 && !lesen} className="h-12 rounded-full px-6 text-white/70 transition hover:text-white disabled:opacity-0">Zurück</button>
        {uebersicht ? (
          <button onClick={absenden} disabled={status === "sendet"} className="h-12 rounded-full bg-violett px-8 font-medium transition hover:bg-[#7258e6] disabled:opacity-60">
            {status === "sendet" ? "Wird gesendet…" : "Antworten absenden"}
          </button>
        ) : (
          <button onClick={weiter} className="h-12 rounded-full bg-violett px-8 font-medium transition hover:bg-[#7258e6]">Weiter</button>
        )}
      </footer>
    </main>
  );
}
