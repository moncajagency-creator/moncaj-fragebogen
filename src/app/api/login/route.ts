import { NextResponse } from "next/server";
import { aktiverDurchgang, db, COOKIE } from "@/lib/db";
import { gleich, pwHash, sha256, zufall } from "@/lib/krypto";

const FENSTER = 15 * 60_000;
const MAX = 8;

export async function POST(req: Request) {
  const d = await db();
  const ip = req.headers.get("cf-connecting-ip") ?? "lokal";
  const key = await sha256("ip:" + ip);
  const jetzt = Date.now();
  await d.prepare("DELETE FROM versuch WHERE zeit<?").bind(jetzt - FENSTER).run();
  const n = await d.prepare("SELECT COUNT(*) AS n FROM versuch WHERE schluessel=?").bind(key).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX) return NextResponse.json({ ok: false, grund: "gesperrt" }, { status: 429 });

  const { passwort } = (await req.json().catch(() => ({}))) as { passwort?: string };
  const pw = String(passwort ?? "").trim().toUpperCase();
  const run = await aktiverDurchgang();
  let ok = false;
  if (run?.pw_hash && run.pw_salt && pw.length > 0 && pw.length < 100) ok = gleich(await pwHash(pw, run.pw_salt), run.pw_hash);
  if (!ok || !run) {
    await d.prepare("INSERT INTO versuch(schluessel,zeit) VALUES(?,?)").bind(key, jetzt).run();
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const token = zufall();
  await d.prepare("INSERT INTO sitzung(token_hash,durchgang_id,laeuft_ab) VALUES(?,?,?)").bind(await sha256(token), run.id, jetzt + 8 * 3600_000).run();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: 8 * 3600 });
  return res;
}
