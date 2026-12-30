import { db } from "./db";

export type Frage = { typ: "t" | "a" | "r" | "c"; id: string; text: string; pflicht: boolean; nurEins: boolean; optionen?: string[]; hinweis?: string };
export type Block = { titel: string; intro: string; fragen: Frage[] };
export type FrageMitBlock = Frage & { block: string; intro: string };

// Die Fragen liegen in der Datenbank und werden erst nach dem Login geladen
export async function ladeFragen(): Promise<FrageMitBlock[]> {
  const r = await (await db()).prepare("SELECT daten FROM fragen WHERE id='standard'").first<{ daten: string }>();
  const bloecke: Block[] = r ? JSON.parse(r.daten) : [];
  return bloecke.flatMap((b) => b.fragen.map((f) => ({ ...f, block: b.titel, intro: b.intro })));
}
