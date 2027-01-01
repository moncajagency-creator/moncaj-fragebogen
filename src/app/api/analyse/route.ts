import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { istAdmin } from "@/lib/redaktion";
import { eintraegeVon, gueltig, sitzungsTalent } from "@/lib/talent";

const H = { "cache-control": "no-store" };
const kein = () => NextResponse.json({ ok: false }, { status: 401, headers: H });

// Talent sieht nur die eigenen Einträge. Verwaltung kann mit ?vorschau=<id> dieselbe Ansicht lesen (nur lesen).
async function wer(req: Request) {
  const v = new URL(req.url).searchParams.get("vorschau");
  if (v) {
    if (!(await istAdmin())) return null;
    const t = await (await db()).prepare("SELECT id,name,aktiv FROM talent WHERE id=?").bind(v).first<{ id: string; name: string }>();
    return t ? { ...t, vorschau: true } : null;
  }
  const t = await sitzungsTalent();
  return t ? { ...t, vorschau: false } : null;
}

export async function GET(req: Request) {
  const t = await wer(req);
  if (!t) return kein();
  return NextResponse.json({ name: t.name, vorschau: t.vorschau, rows: await eintraegeVon(t.id) }, { headers: H });
}

// Talent darf nur eigene Termine (Quelle "t") anlegen, ändern oder löschen.
export async function PUT(req: Request) {
  const t = await sitzungsTalent();
  if (!t) return kein();
  const b = (await req.json().catch(() => null)) as { rows?: Record<string, unknown> } | null;
  const ein = Object.entries(b?.rows ?? {});
  for (const [, r] of ein) if (r && typeof r === "object") (r as Record<string, unknown>).tid = t.id;
  const ok = ein.length > 0 && ein.length <= 100 && ein.every(([i, r]) => gueltig(i, r) && r.art === "termin" && r.q === "t");
  if (!ok) return NextResponse.json({ ok: false }, { status: 400 });
  const d = await db();
  const n = await d.prepare("SELECT COUNT(*) AS n FROM analyse WHERE talent_id=?").bind(t.id).first<{ n: number }>();
  if ((n?.n ?? 0) + ein.length > 3000) return NextResponse.json({ ok: false }, { status: 400 });
  await d.batch(
    ein.map(([i, r]) =>
      d.prepare(
        "INSERT INTO analyse(id,talent_id,art,u,daten) VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET u=excluded.u, daten=excluded.daten WHERE analyse.talent_id=excluded.talent_id AND analyse.art='termin' AND json_extract(analyse.daten,'$.q')='t' AND excluded.u>=analyse.u",
      ).bind(i, t.id, "termin", (r as { u: number }).u, JSON.stringify(r)),
    ),
  );
  return NextResponse.json({ name: t.name, vorschau: false, rows: await eintraegeVon(t.id) }, { headers: H });
}
