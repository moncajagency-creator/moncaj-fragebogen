// Erzeugt src/lib/redaktion-html.ts aus src/redaktion/app.html
import fs from "node:fs";
const h = fs.readFileSync("src/redaktion/app.html", "utf8");
fs.writeFileSync("src/lib/redaktion-html.ts", "// Automatisch erzeugt von scripts/redaktion-html.mjs, nicht von Hand ändern\nexport const REDAKTION_HTML = " + JSON.stringify(h) + ";\n");
