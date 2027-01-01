import Link from "next/link";
import { sitzungsDurchgang } from "@/lib/db";
import { Assistent } from "../../components/Assistent";
import { Zugang } from "../../components/Zugang";
import { ladeSatz } from "@/lib/fragen";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const dynamic = "force-dynamic";

export default async function Fragebogen() {
  const run = await sitzungsDurchgang();
  if (!run) {
    // Eigener Einstieg: neutral, der Name erscheint erst nach dem richtigen Passwort
    return (
      <main className="flex flex-1 items-center justify-center px-6 py-16">
        <div className="auf w-full max-w-md text-center">
          <Link href="/" aria-label="Zur Startseite"><img src="/logo.svg" alt="MONCAJ Agency" className="mx-auto mb-14 h-12 w-auto" /></Link>
          <h1 className="text-3xl font-light tracking-tight sm:text-4xl">Herzlich willkommen</h1>
          <p className="mt-4 text-sm text-white/60">Gib dein persönliches Passwort ein, um deinen Fragebogen zu öffnen.</p>
          <div className="mt-12"><Zugang autoFocus /></div>
        </div>
        <p className="fixed bottom-6 left-0 right-0 text-center text-xs tracking-[.3em] text-white/30">BEYOND CREATIVITY.</p>
      </main>
    );
  }
  const { env } = await getCloudflareContext({ async: true });
  const w3f = (env as unknown as { W3F_KEY?: string }).W3F_KEY ?? "";
  const satz = await ladeSatz(run.fragen_id || "standard");
  return <Assistent name={run.name} lauf={run.id} fragen={satz.fragen} lesen={satz.lesen} w3f={w3f} />;
}
