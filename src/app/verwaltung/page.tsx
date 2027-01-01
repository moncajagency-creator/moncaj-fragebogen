"use client";
import { useEffect, useState } from "react";
import { Auge } from "../../components/Auge";

type Zeile = { id: string; name: string; status: string; erstellt: number; abgegeben: number | null };
const zeit = (t: number | null) => (t ? new Date(t).toLocaleString("de-DE", { timeZone: "Europe/Berlin" }) : "–");

export default function Verwaltung() {
  const [key, setKey] = useState("");
  const [zeigen, setZeigen] = useState(false);
  const [liste, setListe] = useState<Zeile[] | null>(null);
  const [name, setName] = useState("");
  const [satz, setSatz] = useState("standard");
  const [info, setInfo] = useState("");
  const [antw, setAntw] = useState<Record<string, unknown> | null>(null);
  const [FRAGEN, setFragen] = useState<{ id: string; text: string }[]>([]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async function api(aktion: string, x: Record<string, string> = {}): Promise<any> {
    const r = await fetch("/api/verwaltung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ key, aktion, ...x }) });
    if (r.status === 429) { setInfo("Zu viele Versuche. Bitte in 15 Minuten noch einmal."); setListe(null); return null; }
    if (r.status === 401) { if (key) setInfo("Passwort falsch."); setListe(null); return null; }
    return r.json();
  }
  async function laden() { const r = await api("liste"); if (r) setListe(r.liste); }
  // Schon als Admin angemeldet (Redaktionsplan/Analysen)? Dann direkt öffnen.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { const t = setTimeout(laden, 0); return () => clearTimeout(t); }, []);
  async function tun(aktion: string, x: Record<string, string>) {
    const r = await api(aktion, x);
    if (r?.passwort) setInfo(`Passwort (wird nur jetzt angezeigt): ${r.passwort}`);
    if (aktion === "antworten") { setAntw(r?.antwort?.daten ?? {}); setFragen(r?.fragen ?? []); }
    await laden();
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-12">
      <h1 className="text-2xl font-semibold">Verwaltung</h1>
      {!liste ? (
        <form className="mt-8 flex gap-3" onSubmit={(e) => { e.preventDefault(); laden(); }}>
          <label className="sr-only" htmlFor="k">Admin-Passwort</label>
          <div className="relative flex-1">
            <input id="k" type={zeigen ? "text" : "password"} value={key} onChange={(e) => setKey(e.target.value)} placeholder="Admin-Passwort" className="h-12 w-full rounded-full border border-white/15 bg-white/[.04] pl-5 pr-14" />
            <Auge sichtbar={zeigen} umschalten={() => setZeigen((v) => !v)} />
          </div>
          <button className="h-12 rounded-full bg-violett px-6">Öffnen</button>
        </form>
      ) : (
        <>
          <form className="mt-8 flex gap-3" onSubmit={(e) => { e.preventDefault(); if (name.trim()) { tun("neu", { name, fragen: satz.trim() || "standard" }); setName(""); } }}>
            <label className="sr-only" htmlFor="n">Vorname</label>
            <input id="n" value={name} onChange={(e) => setName(e.target.value)} placeholder="Vorname der Person" className="h-12 flex-1 rounded-full border border-white/15 bg-white/[.04] px-5" />
            <label className="sr-only" htmlFor="s">Fragensatz</label>
            <input id="s" value={satz} onChange={(e) => setSatz(e.target.value)} placeholder="Fragensatz" title="Fragensatz (Standard: standard)" className="h-12 w-36 rounded-full border border-white/15 bg-white/[.04] px-5" />
            <button className="h-12 rounded-full bg-violett px-6">Entwurf anlegen</button>
          </form>
          {info && <p role="status" className="mt-4 rounded-xl bg-violett/20 p-4 font-mono">{info}</p>}
          <table className="mt-8 w-full text-left text-sm">
            <thead className="text-white/50"><tr><th className="py-2">Name</th><th>Status</th><th>Abgegeben</th><th /></tr></thead>
            <tbody>
              {liste.map((z) => (
                <tr key={z.id} className="border-t border-white/10">
                  <td className="py-3">{z.name}</td><td>{z.status}</td><td>{zeit(z.abgegeben)}</td>
                  <td className="space-x-3 text-right">
                    {z.status !== "aktiv" && z.status !== "abgeschlossen" && <button className="text-flieder" onClick={() => tun("aktivieren", { id: z.id })}>Aktivieren</button>}
                    {z.status === "aktiv" && <button className="text-flieder" onClick={() => tun("deaktivieren", { id: z.id })}>Deaktivieren</button>}
                    {z.status === "abgeschlossen" && <button className="text-flieder" onClick={() => tun("antworten", { id: z.id })}>Antworten</button>}
                    <button className="text-white/50" onClick={() => tun("zuruecksetzen", { id: z.id })}>Neues Passwort</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {antw && (
            <dl className="mt-10 space-y-4">
              {FRAGEN.map((f) => (
                <div key={f.id}><dt className="text-sm text-white/50">{f.text}</dt><dd className="whitespace-pre-wrap">{String(Array.isArray(antw[f.id]) ? (antw[f.id] as string[]).join(", ") : antw[f.id] ?? "–")}</dd></div>
              ))}
            </dl>
          )}
        </>
      )}
    </main>
  );
}
