import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cookies } from "next/headers";
import { sha256 } from "./krypto";

export type Durchgang = { id: string; name: string; pw_hash: string | null; pw_salt: string | null; status: string; fragen_id: string; erstellt: number; aktiviert: number | null; abgegeben: number | null };

export async function db(): Promise<D1Database> {
  const { env } = await getCloudflareContext({ async: true });
  return (env as unknown as { DB: D1Database }).DB;
}

export async function aktiverDurchgang() {
  return (await (await db()).prepare("SELECT * FROM durchgang WHERE status='aktiv' LIMIT 1").first<Durchgang>()) ?? null;
}

export const COOKIE = "__Host-moncaj";

export async function sitzungsDurchgang() {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const d = await db();
  const row = await d
    .prepare("SELECT d.* FROM sitzung s JOIN durchgang d ON d.id=s.durchgang_id WHERE s.token_hash=? AND s.laeuft_ab>? AND d.status='aktiv'")
    .bind(await sha256(t), Date.now())
    .first<Durchgang>();
  return row ?? null;
}
