import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { gleich, sha256 } from "@/lib/krypto";
import { ADMIN_COOKIE, ADMIN_TAGE, adminKey, adminToken } from "@/lib/redaktion";
import { adminFehlversuch, adminGesperrt } from "@/lib/sperre";

export async function POST(req: Request) {
  const d = await db();
  if (await adminGesperrt(d, req)) return NextResponse.json({ ok: false, grund: "gesperrt" }, { status: 429 });
  const { pw } = (await req.json().catch(() => ({}))) as { pw?: unknown };
  const key = await adminKey();
  const ok = !!key && typeof pw === "string" && pw.length < 200 && gleich(await sha256(pw), await sha256(key));
  if (!ok) {
    await adminFehlversuch(d, req);
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, await adminToken(key), { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: ADMIN_TAGE * 86400 });
  return res;
}
