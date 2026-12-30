import { redirect } from "next/navigation";
import { sitzungsDurchgang } from "@/lib/db";
import { Assistent } from "../../components/Assistent";
import { ladeSatz } from "@/lib/fragen";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export default async function Fragebogen() {
  const run = await sitzungsDurchgang();
  if (!run) redirect("/");
  const { env } = await getCloudflareContext({ async: true });
  const w3f = (env as unknown as { W3F_KEY?: string }).W3F_KEY ?? "";
  const satz = await ladeSatz(run.fragen_id || "standard");
  return <Assistent name={run.name} lauf={run.id} fragen={satz.fragen} lesen={satz.lesen} w3f={w3f} />;
}
