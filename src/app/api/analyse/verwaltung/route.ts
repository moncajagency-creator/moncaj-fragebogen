import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { neuesPasswort, zufall } from "@/lib/krypto";
import { istAdmin } from "@/lib/redaktion";
import { EINLADUNG_TAGE, gueltig, pwSchluessel } from "@/lib/talent";
import { sha256 } from "@/lib/krypto";

const H = { "cache-control": "no-store" };
const kein = () => NextResponse.json({ ok: false }, { status: 401, headers: H });
const fehler = () => NextResponse.json({ ok: false }, { status: 400, headers: H });

async function alles() {
  const d = await db();
  const t = await d.prepare("SELECT t.id,t.name,t.aktiv,t.erstellt,(t.pw_hash IS NOT NULL) AS hat_pw,(SELECT MAX(laeuft_ab) FROM talent_einladung e WHERE e.talent_id=t.id AND e.laeuft_ab>?) AS einladung FROM talent t ORDER BY t.erstellt").bind(Date.now()).all();
  const r = await d.prepare("SELECT daten FROM analyse").all<{ daten: string }>();
  const rows: Record<string, unknown> = {};
  for (const x of r.results) {
    const z = JSON.parse(x.daten) as { id: string; x?: number };
    if (!z.x) rows[z.id] = z;
  }
  return NextResponse.json({ talente: t.results, rows }, { headers: H });
}

export async function GET() {
  if (!(await istAdmin())) return kein();
  return alles();
}

// Zugänge: anlegen, neues Passwort, sperren/entsperren. Das Passwort wird nur in dieser Antwort einmal gezeigt.
export async function POST(req: Request) {
  if (!(await istAdmin())) return kein();
  const b = (await req.json().catch(() => ({}))) as { aktion?: string; id?: string; name?: string; aktiv?: boolean };
  const d = await db();
  if (b.aktion === "neu") {
    const name = String(b.name ?? "").trim();
    if (!name || name.length > 60) return fehler();
    const id = zufall(8);
    // Ohne Passwort anlegen: das Talent legt es über den Einladungslink selbst fest (oder Verwaltung erzeugt eins).
    await d.prepare("INSERT INTO talent(id,name,pw_hash,aktiv,erstellt) VALUES(?,?,NULL,1,?)").bind(id, name, Date.now()).run();
    return NextResponse.json({ ok: true, id, link: await einladung(d, id) }, { headers: H });
  }
  const t = typeof b.id === "string" ? await d.prepare("SELECT id FROM talent WHERE id=?").bind(b.id).first<{ id: string }>() : null;
  if (!t) return fehler();
  if (b.aktion === "einladung") return NextResponse.json({ ok: true, link: await einladung(d, t.id) }, { headers: H });
  if (b.aktion === "einladung_weg") {
    await d.prepare("DELETE FROM talent_einladung WHERE talent_id=?").bind(t.id).run();
    return alles();
  }
  if (b.aktion === "passwort") {
    const pw = neuesPasswort();
    if (!(await pwSchluessel(pw))) return fehler();
    await d.batch([
      d.prepare("UPDATE talent SET pw_hash=? WHERE id=?").bind(await pwSchluessel(pw), t.id),
      d.prepare("DELETE FROM talent_sitzung WHERE talent_id=?").bind(t.id),
    ]);
    return NextResponse.json({ ok: true, pw }, { headers: H });
  }
  if (b.aktion === "aktiv") {
    const st = [d.prepare("UPDATE talent SET aktiv=? WHERE id=?").bind(b.aktiv ? 1 : 0, t.id)];
    if (!b.aktiv) st.push(d.prepare("DELETE FROM talent_sitzung WHERE talent_id=?").bind(t.id));
    await d.batch(st);
    return alles();
  }
  return fehler();
}

// Einmal-Link, 7 Tage gültig. Ein neuer Link macht ältere ungültig. Der Schlüssel steht hinter # und geht so nicht in Server-Logs.
async function einladung(d: D1Database, tid: string) {
  const token = zufall(24);
  await d.batch([
    d.prepare("DELETE FROM talent_einladung WHERE talent_id=? OR laeuft_ab<?").bind(tid, Date.now()),
    d.prepare("INSERT INTO talent_einladung(token_hash,talent_id,laeuft_ab) VALUES(?,?,?)").bind(await sha256(token), tid, Date.now() + EINLADUNG_TAGE * 864e5),
  ]);
  return "https://moncaj-agency.de/analyse#einladung=" + token;
}

export async function PUT(req: Request) {
  if (!(await istAdmin())) return kein();
  const b = (await req.json().catch(() => null)) as { rows?: Record<string, unknown> } | null;
  const ein = Object.entries(b?.rows ?? {});
  if (!ein.length || ein.length > 500 || !ein.every(([i, r]) => gueltig(i, r))) return fehler();
  const d = await db();
  const ids = [...new Set(ein.map(([, r]) => (r as { tid: string }).tid))];
  for (const tid of ids) if (!(await d.prepare("SELECT 1 FROM talent WHERE id=?").bind(tid).first())) return fehler();
  await d.batch(
    ein.map(([i, r]) => {
      const z = r as { u: number; tid: string; art: string };
      return d.prepare("INSERT INTO analyse(id,talent_id,art,u,daten) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET u=excluded.u, daten=excluded.daten, art=excluded.art WHERE excluded.u>=analyse.u AND analyse.talent_id=excluded.talent_id")
        .bind(i, z.tid, z.art, z.u, JSON.stringify(r));
    }),
  );
  return alles();
}
