import { cookies } from "next/headers";
import { db } from "./db";
import { sha256 } from "./krypto";

export const TALENT_COOKIE = "__Host-moncaj-talent";
export const TALENT_TAGE = 30;
export type Talent = { id: string; name: string; aktiv: number };

// Passwörter werden vom System zufällig erzeugt (60 Bit), daher reicht SHA-256 mit Präfix und ein direkter Index-Zugriff.
export const pwSchluessel = (pw: string) => sha256("talent:" + pw.trim().toUpperCase());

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
