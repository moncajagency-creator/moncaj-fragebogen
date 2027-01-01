import { NextResponse } from "next/server";
import { adminKey, istAdmin } from "@/lib/redaktion";
import { adminFehlversuch, adminGesperrt } from "@/lib/sperre";
import { db, type Durchgang } from "@/lib/db";
import { ladeFragen } from "@/lib/fragen";
import { gleich, neuesPasswort, pwHash, sha256, zufall } from "@/lib/krypto";

/** Zugang: gültiges Admin-Cookie (vom Login) ODER Admin-Passwort, das über die gemeinsame Sperre läuft. */
async function berechtigt(d: D1Database, req: Request, key: unknown): Promise<"ok" | "nein" | "gesperrt"> {
  if (await istAdmin()) return "ok";
  if (typeof key !== "string" || !key) return "nein";
  if (await adminGesperrt(d, req)) return "gesperrt";
  const soll = await adminKey();
  if (soll && key.length < 200 && gleich(await sha256(key), await sha256(soll))) return "ok";
  await adminFehlversuch(d, req);
  return "nein";
}

async function neuesPw(d: D1Database, id: string) {
  const pw = neuesPasswort();
  const salt = zufall(16);
  await d.prepare("UPDATE durchgang SET pw_hash=?, pw_salt=? WHERE id=?").bind(await pwHash(pw, salt), salt, id).run();
  return pw;
}

// resetQuestionnaire(runId): neues Passwort, Antworten und Sitzungen weg, zurück auf Entwurf
export async function resetQuestionnaire(d: D1Database, id: string) {
  await d.batch([
    d.prepare("DELETE FROM antwort WHERE durchgang_id=?").bind(id),
    d.prepare("DELETE FROM sitzung WHERE durchgang_id=?").bind(id),
    d.prepare("UPDATE durchgang SET status='entwurf', abgegeben=NULL, aktiviert=NULL WHERE id=?").bind(id),
  ]);
  return neuesPw(d, id);
}

export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { key?: string; aktion?: string; id?: string; name?: string; fragen?: string };
  const d = await db();
  const z = await berechtigt(d, req, b.key);
  if (z !== "ok") return NextResponse.json({ ok: false }, { status: z === "gesperrt" ? 429 : 401 });
  const id = String(b.id ?? "");
  switch (b.aktion) {
    case "liste": {
      const r = await d.prepare("SELECT id,name,status,fragen_id,erstellt,aktiviert,abgegeben FROM durchgang ORDER BY erstellt DESC").all<Durchgang>();
      return NextResponse.json({ ok: true, liste: r.results });
    }
    case "neu": {
      const name = String(b.name ?? "").trim().slice(0, 40);
      if (!name) return NextResponse.json({ ok: false }, { status: 400 });
      const satz = String(b.fragen ?? "standard").trim() || "standard";
      if (!(await d.prepare("SELECT 1 FROM fragen WHERE id=?").bind(satz).first())) return NextResponse.json({ ok: false, fehler: "Fragensatz unbekannt" }, { status: 400 });
      const nid = zufall(8);
      await d.prepare("INSERT INTO durchgang(id,name,status,fragen_id,erstellt) VALUES(?,?,'entwurf',?,?)").bind(nid, name, satz, Date.now()).run();
      return NextResponse.json({ ok: true, id: nid, passwort: await neuesPw(d, nid) });
    }
    case "aktivieren": {
      await d.batch([
        d.prepare("UPDATE durchgang SET status='deaktiviert' WHERE status='aktiv'"),
        d.prepare("UPDATE durchgang SET status='aktiv', aktiviert=? WHERE id=? AND status IN ('entwurf','deaktiviert') AND pw_hash IS NOT NULL").bind(Date.now(), id),
      ]);
      return NextResponse.json({ ok: true });
    }
    case "deaktivieren":
      await d.batch([
        d.prepare("UPDATE durchgang SET status='deaktiviert' WHERE id=? AND status='aktiv'").bind(id),
        d.prepare("DELETE FROM sitzung WHERE durchgang_id=?").bind(id),
      ]);
      return NextResponse.json({ ok: true });
    case "zuruecksetzen":
      return NextResponse.json({ ok: true, passwort: await resetQuestionnaire(d, id) });
    case "antworten": {
      const r = await d.prepare("SELECT daten,zeit FROM antwort WHERE durchgang_id=?").bind(id).first<{ daten: string; zeit: number }>();
      const dg = await d.prepare("SELECT fragen_id FROM durchgang WHERE id=?").bind(id).first<{ fragen_id: string }>();
      return NextResponse.json({ ok: true, antwort: r ? { zeit: r.zeit, daten: JSON.parse(r.daten) } : null, fragen: await ladeFragen(dg?.fragen_id || "standard") });
    }
  }
  return NextResponse.json({ ok: false }, { status: 400 });
}
