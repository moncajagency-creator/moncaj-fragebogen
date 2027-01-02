/** Inhalte der öffentlichen Seite. Nur, was wirklich gilt: keine Preise, keine Kunden, keine Zahlen. */

export const KONTAKT = "info@moncaj-agency.de";

/** Unsere eigenen Profile (beide @moncaj.agency). */
export const SOZIAL = [
  { name: "Instagram", handle: "@moncaj.agency", url: "https://www.instagram.com/moncaj.agency" },
  { name: "TikTok", handle: "@moncaj.agency", url: "https://www.tiktok.com/@moncaj.agency" },
];

/** Impressum kommt mit der Gewerbeanmeldung (Entscheidung Ermond). Anschrift erst dann eintragen. */
export const IMPRESSUM: { name: string; strasse: string | null; ort: string | null } = {
  name: "Ermond Cakaj",
  strasse: null,
  ort: null,
};

export const BEREICHE = [
  { href: "/analyse", titel: "Analyse", text: "Für Talente: eigene Zahlen, Beiträge und Feedback auf einen Blick.", login: "Talent-Login" },
  { href: "/analyse#kalender", titel: "Kalender", text: "Belegte Zeiten eintragen, Termine von MONCAJ sehen.", login: "Talent-Login" },
  { href: "/admin", titel: "Admin", text: "Redaktionsplan, Analyse-Verwaltung und Fragebögen.", login: "Admin-Login" },
] as const;

export const ADMIN_LINKS = [
  { href: "/admin", titel: "Redaktionsplan" },
  { href: "/admin/analyse", titel: "Analyse-Verwaltung" },
  { href: "/verwaltung", titel: "Fragebogen-Verwaltung" },
] as const;
