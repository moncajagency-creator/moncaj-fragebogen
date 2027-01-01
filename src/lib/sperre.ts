import { sha256 } from "./krypto";

/**
 * Sperre für den Admin-Zugang (Redaktionsplan, Analysen, Fragebogen-Verwaltung).
 * Zählt Fehlversuche je IP UND über alle IPs zusammen, damit sich das Passwort
 * auch von vielen Adressen aus nicht durchprobieren lässt.
 * Bestehende Anmeldungen (Admin-Cookie) sind davon nicht betroffen.
 */
const FENSTER = 15 * 60_000;
const MAX_IP = 8;
const MAX_ALLE = 20;

async function ipSchluessel(req: Request) {
  return sha256("redaktion:" + (req.headers.get("cf-connecting-ip") ?? "lokal"));
}

export async function adminGesperrt(d: D1Database, req: Request) {
  await d.prepare("DELETE FROM redaktion_versuch WHERE zeit<?").bind(Date.now() - FENSTER).run();
  const ip = await ipSchluessel(req);
  const r = await d
    .prepare("SELECT COUNT(*) AS alle, SUM(CASE WHEN schluessel=? THEN 1 ELSE 0 END) AS ip FROM redaktion_versuch")
    .bind(ip)
    .first<{ alle: number; ip: number | null }>();
  return (r?.ip ?? 0) >= MAX_IP || (r?.alle ?? 0) >= MAX_ALLE;
}

export async function adminFehlversuch(d: D1Database, req: Request) {
  await d.prepare("INSERT INTO redaktion_versuch(schluessel,zeit) VALUES(?,?)").bind(await ipSchluessel(req), Date.now()).run();
}
