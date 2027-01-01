// Erzeugt src/lib/analyse-html.ts aus src/analyse/*.html. Das Grund-Design (CSS) kommt aus dem Redaktionsplan, damit alles gleich aussieht.
import fs from "node:fs";
const basis = fs.readFileSync("src/redaktion/app.html", "utf8").match(/<style>([\s\S]*?)<\/style>/)[1];
const zusatz = fs.readFileSync("src/analyse/analyse.css", "utf8");
const gemein = fs.readFileSync("src/analyse/gemein.js", "utf8");
const bau = (f) => fs.readFileSync(f, "utf8").replace("/*BASIS*/", () => basis + "\n" + zusatz).replace("/*GEMEIN*/", () => gemein);
fs.writeFileSync(
  "src/lib/analyse-html.ts",
  "// Automatisch erzeugt von scripts/analyse-html.mjs, nicht von Hand ändern\nexport const TALENT_HTML = " + JSON.stringify(bau("src/analyse/talent.html")) +
    ";\nexport const ANALYSE_ADMIN_HTML = " + JSON.stringify(bau("src/analyse/admin.html")) + ";\n",
);
