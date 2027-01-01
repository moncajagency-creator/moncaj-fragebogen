import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies } from "next/headers";
import { gleich } from "./krypto";

export const ADMIN_COOKIE = "__Host-moncaj-admin";
export const ADMIN_TAGE = 30;
const enc = new TextEncoder();

export async function adminKey() {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as { ADMIN_KEY?: string }).ADMIN_KEY ?? "";
}

export async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(msg)))].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function adminToken(key: string) {
  const ab = Date.now() + ADMIN_TAGE * 864e5;
  return `${ab}.${await hmac(key, "redaktion:" + ab)}`;
}

export async function istAdmin() {
  const key = await adminKey();
  const t = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!key || !t) return false;
  const [ab, sig] = t.split(".");
  if (!ab || !sig || !(Number(ab) > Date.now())) return false;
  return gleich(sig, await hmac(key, "redaktion:" + ab));
}

const FELDER = new Set(["id", "u", "x", "ti", "t", "s", "d", "z", "fo", "f", "q", "c", "h", "mu", "w", "l", "a", "n", "p"]);
export type Zeile = Record<string, unknown> & { id: string; u: number };
export function gueltig(id: string, r: unknown): r is Zeile {
  if (typeof id !== "string" || id.length < 1 || id.length > 64 || !r || typeof r !== "object") return false;
  const z = r as Record<string, unknown>;
  if (z.id !== id || typeof z.u !== "number" || !Number.isFinite(z.u)) return false;
  for (const [k, v] of Object.entries(z)) {
    if (!FELDER.has(k)) return false;
    if (k === "p") {
      if (!Array.isArray(v) || v.length > 10 || v.some((x) => typeof x !== "string" || x.length > 40)) return false;
    } else if (typeof v === "string" && v.length > 4000) return false;
    else if (typeof v !== "string" && typeof v !== "number") return false;
  }
  return true;
}
