import { REDAKTION_HTML } from "@/lib/redaktion-html";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(REDAKTION_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
