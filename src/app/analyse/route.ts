import { TALENT_HTML } from "@/lib/analyse-html";

export const dynamic = "force-dynamic";

export function GET() {
  return new Response(TALENT_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}
