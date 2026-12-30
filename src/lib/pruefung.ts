import type { Frage } from "./fragen";

export type Wert = string | string[];

export function leer(v?: Wert) {
  return !v || (Array.isArray(v) ? v.length === 0 : v.trim() === "");
}

function gueltigesDatum(s: string) {
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s.trim());
  if (!m) return false;
  const [t, mo, j] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(j, mo - 1, t);
  const jahr = new Date().getFullYear();
  return d.getFullYear() === j && d.getMonth() === mo - 1 && d.getDate() === t && j >= jahr - 100 && j <= jahr - 10;
}

// Eine Prüfung für Browser und Server: liefert eine Meldung oder ""
export function pruefeAntwort(f: Pick<Frage, "id" | "typ" | "optionen">, v?: Wert): string {
  if (leer(v)) return f.typ === "c" ? "Bitte wähle mindestens eine Antwort." : f.typ === "r" ? "Bitte wähle eine Antwort." : "Bitte beantworte diese Frage.";
  if (f.typ === "r" && (typeof v !== "string" || !f.optionen?.includes(v))) return "Bitte wähle eine Antwort.";
  if (f.typ === "c" && (!Array.isArray(v) || !v.some((x) => f.optionen?.includes(x)))) return "Bitte wähle mindestens eine Antwort.";
  if (f.typ !== "t" && f.typ !== "a") return "";
  const s = String(v).trim();
  switch (f.id) {
    case "name":
      if (!/\p{L}{2,}.*\s+.*\p{L}{2,}/u.test(s) || /\d/.test(s)) return "Bitte gib Vor- und Nachnamen an.";
      break;
    case "geburt":
      if (!gueltigesDatum(s)) return "Bitte gib dein Geburtsdatum so an: TT.MM.JJJJ, z. B. 01.01.2000.";
      break;
    case "adresse":
      if (!/\p{L}{3,}/u.test(s) || !/\b\d{5}\b/.test(s)) return "Bitte gib Straße, Hausnummer, PLZ (5 Ziffern) und Ort an.";
      break;
    case "tel": {
      const ziffern = s.replace(/\D/g, "").length;
      if (!/^\+?[\d\s\-/()]+$/.test(s) || ziffern < 6 || ziffern > 15) return "Bitte gib eine gültige Telefonnummer ein. Erlaubt sind nur Ziffern, +, Leerzeichen und Bindestrich.";
      break;
    }
    case "email":
      if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(s)) return "Bitte gib eine gültige E-Mail-Adresse ein, z. B. name@gmail.com.";
      break;
    default:
      if (s.length < 2) return "Bitte beantworte diese Frage.";
  }
  return "";
}
