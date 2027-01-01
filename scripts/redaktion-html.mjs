// Erzeugt src/lib/redaktion-html.ts aus src/redaktion/app.html (Zeichen aus public/zeichen.svg). node scripts/redaktion-html.mjs
import fs from "node:fs";
let z = fs.readFileSync("public/zeichen.svg", "utf8");
z = z.slice(z.indexOf("<svg")).replace(/ xmlns:c2pa="[^"]*"/, "").replace(/<title>.*?<\/title>/s, "").replace(/ width="\d+" height="\d+"/, "").replace("<svg ", '<svg aria-hidden="true" ');
const zb = z.replace(/id="/g, 'id="a').replace(/url\(#/g, "url(#a").replace(/href="#/g, 'href="#a');
const h = fs.readFileSync("src/redaktion/app.html", "utf8").replace("<div>__ZEICHEN__</div>", "<div>" + zb + "</div>").replace("__ZEICHEN__", z);
fs.writeFileSync("src/lib/redaktion-html.ts", "// Automatisch erzeugt von scripts/redaktion-html.mjs, nicht von Hand ändern\nexport const REDAKTION_HTML = " + JSON.stringify(h) + ";\n");
