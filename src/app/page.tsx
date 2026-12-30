import { Start } from "../components/Start";
import { aktiverDurchgang } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Home() {
  const run = await aktiverDurchgang();
  return <Start name={run?.name} aktiv={!!run} />;
}
