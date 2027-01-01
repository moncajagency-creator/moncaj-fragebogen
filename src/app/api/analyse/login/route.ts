import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { sha256, zufall } from "@/lib/krypto";
import { pwSchluessel, TALENT_COOKIE, TALENT_TAGE } from "@/lib/talent";

const FENSTER = 15 * 60_000;
const MAX = 8;

export async function POST(req: Request) {
  const d = await db();
  const ip = await sha256("analyse:" + (req.headers.get("cf-connecting-ip") ?? "lokal"));
  const jetzt = Date.now();
  await d.prepare("DELETE FROM redaktion_versuch WHERE zeit<?").bind(jetzt - FENSTER).run();
  const n = await d.prepare("SELECT COUNT(*) AS n FROM redaktion_versuch WHERE schluessel=?").bind(ip).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX) return NextResponse.json({ ok: false, grund: "gesperrt" }, { status: 429 });
  const { pw } = (await req.json().catch(() => ({}))) as { pw?: unknown };
  const t =
    typeof pw === "string" && pw.length > 0 && pw.length < 100
      ? await d.prepare("SELECT id FROM talent WHERE pw_hash=? AND aktiv=1").bind(await pwSchluessel(pw)).first<{ id: string }>()
      : null;
  if (!t) {
    await d.prepare("INSERT INTO redaktion_versuch(schluessel,zeit) VALUES(?,?)").bind(ip, jetzt).run();
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const token = zufall();
  await d.prepare("DELETE FROM talent_sitzung WHERE laeuft_ab<?").bind(jetzt).run();
  await d.prepare("INSERT INTO talent_sitzung(token_hash,talent_id,laeuft_ab) VALUES(?,?,?)").bind(await sha256(token), t.id, jetzt + TALENT_TAGE * 864e5).run();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(TALENT_COOKIE, token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: TALENT_TAGE * 86400 });
  return res;
}

export async function DELETE() {
  const t = (await cookies()).get(TALENT_COOKIE)?.value;
  if (t) await (await db()).prepare("DELETE FROM talent_sitzung WHERE token_hash=?").bind(await sha256(t)).run();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(TALENT_COOKIE, "", { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
