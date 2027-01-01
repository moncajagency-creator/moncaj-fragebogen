import type { Metadata } from "next";
import { Rechtsseite } from "../../components/Rechtsseite";
import { IMPRESSUM, KONTAKT } from "@/lib/seite";

export const metadata: Metadata = { title: "Impressum · MONCAJ Agency" };

export default function Impressum() {
  const { name, strasse, ort } = IMPRESSUM;
  const anschrift = strasse && ort ? <>{strasse}<br />{ort}</> : <span className="text-[#ff9b9b]">Anschrift wird ergänzt.</span>;
  return (
    <Rechtsseite titel="Impressum" stand="Januar 2027">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>{name}<br />MONCAJ Agency<br />{anschrift}</p>
      <h2>Kontakt</h2>
      <p>E-Mail: <a href={`mailto:${KONTAKT}`}>{KONTAKT}</a></p>
      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>{name}<br />{anschrift}</p>
      <h2>Verbraucherstreitbeilegung</h2>
      <p>Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
      <h2>Haftung für Inhalte und Links</h2>
      <p>Die Inhalte dieser Seite werden mit Sorgfalt erstellt. Für die Richtigkeit, Vollständigkeit und Aktualität übernehmen wir keine Gewähr. Für Inhalte verlinkter externer Seiten sind ausschließlich deren Betreiber verantwortlich.</p>
      <h2>Urheberrecht</h2>
      <p>Texte, Logo und Gestaltung dieser Seite unterliegen dem deutschen Urheberrecht. Eine Verwendung außerhalb der Grenzen des Urheberrechts bedarf unserer schriftlichen Zustimmung.</p>
    </Rechtsseite>
  );
}
