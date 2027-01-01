import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies } from "next/headers";
import { db } from "./db";
import { hmac } from "./redaktion";
import { NextResponse } from "next/server";
import { sha256, zufall } from "./krypto";

export const TALENT_COOKIE = "__Host-moncaj-talent";
export const TALENT_TAGE = 30;
export type Talent = { id: string; name: string; aktiv: number };

export const EINLADUNG_TAGE = 7;
const GENERIERT = /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/i;

async function pfeffer() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as { TALENT_KEY?: string }).TALENT_KEY ?? "";
}

// Login nur mit Passwort: der Hash ist zugleich der Index. HMAC mit geheimem Schlüssel (Cloudflare-Secret TALENT_KEY),
// damit auch selbst gewählte Passwörter aus einer kopierten Datenbank nicht durchprobiert werden können.
// Alte Zugänge (SHA-256, vor 01.01.2027 abends) funktionieren weiter.
export async function pwSchluessel(pw: string) {
  const p = await pfeffer();
  if (!p) return "";
  const t = pw.trim();
  return "h1:" + (await hmac(p, "talent:" + (GENERIERT.test(t) ? t.toUpperCase() : t)));
}
export async function pwKandidaten(pw: string) {
  const t = pw.trim();
  const k = [await pwSchluessel(t)].filter(Boolean);
  if (GENERIERT.test(t)) k.push(await sha256("talent:" + t.toUpperCase()));
  return k;
}
export function pwPruefen(pw: unknown): string | null {
  if (typeof pw !== "string") return "Bitte ein Passwort eingeben.";
  const t = pw.trim();
  if (t.length < 10) return "Das Passwort muss mindestens 10 Zeichen haben.";
  if (t.length > 100) return "Das Passwort ist zu lang.";
  if (GENERIERT.test(t)) return "Bitte ein eigenes Passwort wählen.";
  return null;
}

export async function sitzungsTalent() {
  const t = (await cookies()).get(TALENT_COOKIE)?.value;
  if (!t || t.length > 200) return null;
  return (
    (await (await db())
      .prepare("SELECT t.id,t.name,t.aktiv FROM talent_sitzung s JOIN talent t ON t.id=s.talent_id WHERE s.token_hash=? AND s.laeuft_ab>? AND t.aktiv=1")
      .bind(await sha256(t), Date.now())
      .first<Talent>()) ?? null
  );
}

export const ARTEN = ["stand", "beitrag", "notiz", "termin", "konto"] as const;
const FELDER = new Set(["id", "u", "tid", "art", "x", "d", "p", "fo", "a", "l", "k", "g", "s", "b", "ti", "lk", "n", "kat", "v", "bis", "q", "h", "st", "qu"]);
export type Eintrag = Record<string, unknown> & { id: string; u: number; tid: string; art: string };

export function gueltig(id: string, r: unknown): r is Eintrag {
  if (typeof id !== "string" || id.length < 1 || id.length > 64 || !r || typeof r !== "object") return false;
  const z = r as Record<string, unknown>;
  if (z.id !== id || typeof z.u !== "number" || !Number.isFinite(z.u)) return false;
  if (typeof z.tid !== "string" || z.tid.length > 64 || !(ARTEN as readonly string[]).includes(z.art as string)) return false;
  for (const [k, v] of Object.entries(z)) {
    if (!FELDER.has(k)) return false;
    if (typeof v === "string") { if (v.length > 4000) return false; }
    else if (typeof v === "number") { if (!Number.isFinite(v) || v < 0 || v > 1e13) return false; }
    else return false;
  }
  if (z.lk !== undefined && !/^https:\/\//.test(String(z.lk))) return false;
  return true;
}

export async function eintraegeVon(tid: string) {
  const r = await (await db()).prepare("SELECT daten FROM analyse WHERE talent_id=?").bind(tid).all<{ daten: string }>();
  const rows: Record<string, Eintrag> = {};
  for (const x of r.results) {
    const z = JSON.parse(x.daten) as Eintrag;
    if (!z.x) rows[z.id] = z;
  }
  return rows;
}

export async function anmelden(tid: string) {
  const d = await db();
  const jetzt = Date.now();
  const token = zufall();
  await d.prepare("DELETE FROM talent_sitzung WHERE laeuft_ab<?").bind(jetzt).run();
  await d.prepare("INSERT INTO talent_sitzung(token_hash,talent_id,laeuft_ab) VALUES(?,?,?)").bind(await sha256(token), tid, jetzt + TALENT_TAGE * 864e5).run();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(TALENT_COOKIE, token, { httpOnly: true, secure: true, sameSite: "strict", path: "/", maxAge: TALENT_TAGE * 86400 });
  return res;
}

