import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { gueltig, istAdmin } from "@/lib/redaktion";

const kein = () => NextResponse.json({ ok: false }, { status: 401, headers: { "cache-control": "no-store" } });

async function alle() {
  const r = await (await db()).prepare("SELECT daten FROM redaktion").all<{ daten: string }>();
  const rows: Record<string, unknown> = {};
  for (const x of r.results) {
    const z = JSON.parse(x.daten) as { id: string };
    rows[z.id] = z;
  }
  return NextResponse.json({ rows }, { headers: { "cache-control": "no-store" } });
}

export async function GET() {
  if (!(await istAdmin())) return kein();
  return alle();
}

export async function PUT(req: Request) {
  if (!(await istAdmin())) return kein();
  const b = (await req.json().catch(() => null)) as { rows?: Record<string, unknown> } | null;
  const ein = Object.entries(b?.rows ?? {});
  if (!ein.length || ein.length > 500 || !ein.every(([i, r]) => gueltig(i, r))) return NextResponse.json({ ok: false }, { status: 400 });
  const d = await db();
  const anzahl = await d.prepare("SELECT COUNT(*) AS n FROM redaktion").first<{ n: number }>();
  if ((anzahl?.n ?? 0) + ein.length > 5000) return NextResponse.json({ ok: false }, { status: 400 });
  await d.batch(
    ein.map(([i, r]) =>
      d.prepare("INSERT INTO redaktion(id,u,daten) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET u=excluded.u, daten=excluded.daten WHERE excluded.u>=redaktion.u")
        .bind(i, (r as { u: number }).u, JSON.stringify(r)),
    ),
  );
  return alle();
}
