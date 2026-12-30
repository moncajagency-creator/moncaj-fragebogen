import { NextResponse } from "next/server";
import { db, sitzungsDurchgang, COOKIE } from "@/lib/db";
import { ladeFragen } from "@/lib/fragen";
import { pruefeAntwort } from "@/lib/pruefung";

export async function POST(req: Request) {
  const run = await sitzungsDurchgang();
  if (!run) return NextResponse.json({ ok: false }, { status: 401 });
  const body = (await req.json().catch(() => null)) as Record<string, string | string[]> | null;
  if (!body) return NextResponse.json({ ok: false }, { status: 400 });
  const FRAGEN = await ladeFragen(run.fragen_id || "standard");
  if (!FRAGEN.length) return NextResponse.json({ ok: false }, { status: 500 });
  const daten: Record<string, string | string[]> = {};
  for (const f of FRAGEN) {
    const v = body[f.id];
    if (Array.isArray(v) && f.typ === "m") daten[f.id] = (f.zeilen ?? []).map((_, k) => (typeof v[k] === "string" && f.optionen?.includes(v[k]) ? v[k] : ""));
    else if (Array.isArray(v)) daten[f.id] = v.filter((x) => f.optionen?.includes(x));
    else if (typeof v === "string") daten[f.id] = v.slice(0, 5000);
  }
  // Alle Fragen sind Pflicht, Format wird hier genauso geprüft wie im Browser
  for (const f of FRAGEN) {
    const v = daten[f.id];
    if (typeof v === "string") daten[f.id] = v.trim();
    const fehler = pruefeAntwort(f, daten[f.id]);
    if (fehler) return NextResponse.json({ ok: false, fehlt: f.id, fehler }, { status: 400 });
  }

  const d = await db();
  const jetzt = Date.now();
  // Antworten speichern, Durchgang abschließen, Passwort und alle Sitzungen löschen: alles in einem Schritt
  const r = await d.batch([
    d.prepare("INSERT INTO antwort(durchgang_id,daten,zeit) VALUES(?,?,?)").bind(run.id, JSON.stringify(daten), jetzt),
    d.prepare("UPDATE durchgang SET status='abgeschlossen', abgegeben=?, pw_hash=NULL, pw_salt=NULL WHERE id=? AND status='aktiv'").bind(jetzt, run.id),
    d.prepare("DELETE FROM sitzung WHERE durchgang_id=?").bind(run.id),
  ]);
  if (!r[1].meta.changes) return NextResponse.json({ ok: false }, { status: 409 });
  const res = NextResponse.json({ ok: true, name: run.name });
  res.cookies.set(COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
