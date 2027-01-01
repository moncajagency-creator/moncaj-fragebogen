import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { sha256 } from "@/lib/krypto";
import { anmelden, pwPruefen, pwSchluessel } from "@/lib/talent";

const FENSTER = 15 * 60_000;
const MAX = 8;

// Einladungslink: ohne pw nur prüfen (Name zurück), mit pw das eigene Passwort festlegen und direkt anmelden.
export async function POST(req: Request) {
  const d = await db();
  const ip = await sha256("einladung:" + (req.headers.get("cf-connecting-ip") ?? "lokal"));
  const jetzt = Date.now();
  await d.prepare("DELETE FROM redaktion_versuch WHERE zeit<?").bind(jetzt - FENSTER).run();
  const n = await d.prepare("SELECT COUNT(*) AS n FROM redaktion_versuch WHERE schluessel=?").bind(ip).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX) return NextResponse.json({ ok: false, grund: "gesperrt" }, { status: 429 });
  const { token, pw } = (await req.json().catch(() => ({}))) as { token?: unknown; pw?: unknown };
  const e =
    typeof token === "string" && /^[0-9a-f]{48}$/.test(token)
      ? await d
          .prepare("SELECT e.talent_id AS id, t.name FROM talent_einladung e JOIN talent t ON t.id=e.talent_id WHERE e.token_hash=? AND e.laeuft_ab>? AND t.aktiv=1")
          .bind(await sha256(token), jetzt)
          .first<{ id: string; name: string }>()
      : null;
  if (!e) {
    await d.prepare("INSERT INTO redaktion_versuch(schluessel,zeit) VALUES(?,?)").bind(ip, jetzt).run();
    return NextResponse.json({ ok: false, grund: "ungueltig" }, { status: 404 });
  }
  if (pw === undefined) return NextResponse.json({ ok: true, name: e.name });
  const f = pwPruefen(pw);
  if (f) return NextResponse.json({ ok: false, grund: f }, { status: 400 });
  const h = await pwSchluessel(pw as string);
  if (!h) return NextResponse.json({ ok: false, grund: "Das geht gerade nicht. Bitte melde dich bei MONCAJ." }, { status: 500 });
  const belegt = await d.prepare("SELECT 1 FROM talent WHERE pw_hash=? AND id<>?").bind(h, e.id).first();
  if (belegt) return NextResponse.json({ ok: false, grund: "Bitte wähle ein anderes Passwort." }, { status: 400 });
  await d.batch([
    d.prepare("UPDATE talent SET pw_hash=? WHERE id=?").bind(h, e.id),
    d.prepare("DELETE FROM talent_einladung WHERE talent_id=?").bind(e.id),
    d.prepare("DELETE FROM talent_sitzung WHERE talent_id=?").bind(e.id),
  ]);
  return anmelden(e.id);
}
