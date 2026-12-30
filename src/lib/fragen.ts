import { db } from "./db";

// typ m: Tabelle, eine Auswahl pro Zeile (Wert: Liste in Reihenfolge der Zeilen)
export type Frage = { typ: "t" | "a" | "r" | "c" | "m"; id: string; text: string; pflicht: boolean; nurEins: boolean; optionen?: string[]; zeilen?: string[]; hinweis?: string };
export type Block = { titel: string; intro: string; fragen: Frage[] };
export type FrageMitBlock = Frage & { block: string; intro: string };
// Optionaler Leseteil vor den Fragen
export type Lesen = { titel: string; intro?: string; abschnitte: { titel: string; text: string }[]; weiter?: string };
export type Fragensatz = { lesen: Lesen | null; fragen: FrageMitBlock[] };

// Gespeichert als Liste von Blöcken (alt) oder als { lesen, bloecke }
export async function ladeSatz(id = "standard"): Promise<Fragensatz> {
  const r = await (await db()).prepare("SELECT daten FROM fragen WHERE id=?").bind(id).first<{ daten: string }>();
  const roh = r ? JSON.parse(r.daten) : [];
  const bloecke: Block[] = Array.isArray(roh) ? roh : roh.bloecke ?? [];
  const lesen: Lesen | null = Array.isArray(roh) ? null : roh.lesen ?? null;
  return { lesen, fragen: bloecke.flatMap((b) => b.fragen.map((f) => ({ ...f, block: b.titel, intro: b.intro }))) };
}

// Die Fragen liegen in der Datenbank und werden erst nach dem Login geladen
export async function ladeFragen(id = "standard"): Promise<FrageMitBlock[]> {
  return (await ladeSatz(id)).fragen;
}
