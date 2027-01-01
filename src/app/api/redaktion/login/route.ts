import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { gleich, sha256 } from "@/lib/krypto";
import { ADMIN_COOKIE, ADMIN_TAGE, adminKey, adminToken } from "@/lib/redaktion";

const FENSTER = 15 * 60_000;
const MAX = 8;

export async function POST(req: Request) {
  const d = await db();
  const ip = await sha256("redaktion:" + (req.headers.get("cf-connecting-ip") ?? "lokal"));
  const jetzt = Date.now();
  await d.prepare("DELETE FROM redaktion_versuch WHERE zeit<?").bind(jetzt - FENSTER).run();
  const n = await d.prepare("SELECT COUNT(*) AS n FROM redaktion_versuch WHERE schluessel=?").bind(ip).first<{ n: number }>();
  if ((n?.n ?? 0) >= MAX) return NextResponse.json({ ok: false, grund: "gesperrt" }, { status: 429 });
  const { pw } = (await req.json().catch(() => ({}))) as { pw?: unknown };
  const key = await adminKey();
  const ok = !!key && typeof pw === "string" && pw.length < 200 && gleich(await sha256(pw), await sha256(key));
  if (!ok) {
    await d.prepare("INSERT INTO redaktion_versuch(schluessel,zeit) VALUES(?,?)").bind(ip, jetzt).run();
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await adminToken(key), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: ADMIN_TAGE * 86400 });
  return res;
}
