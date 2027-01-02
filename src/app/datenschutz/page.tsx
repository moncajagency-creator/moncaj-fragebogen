import type { Metadata } from "next";
import { Rechtsseite } from "../../components/Rechtsseite";
import { IMPRESSUM, KONTAKT } from "@/lib/seite";

export const metadata: Metadata = { title: "Datenschutz · MONCAJ Agency" };

export default function Datenschutz() {
  const { name, strasse, ort } = IMPRESSUM;
  return (
    <Rechtsseite titel="Datenschutzerklärung" stand="Januar 2027">
      <h2>1. Verantwortlicher</h2>
      <p>{name}, MONCAJ Agency{strasse && ort ? <>, {strasse}, {ort}</> : null}<br />E-Mail: <a href={`mailto:${KONTAKT}`}>{KONTAKT}</a></p>

      <h2>2. Das Wichtigste in Kürze</h2>
      <ul>
        <li>Keine Werbe- oder Analyse-Tracker, keine Social-Media-Plugins, kein Google Fonts. Die Schrift liegt auf unserem eigenen Server.</li>
        <li>Cookies setzen wir nur, wenn du dich anmeldest, und nur, damit der Login funktioniert.</li>
        <li>Daten, die du uns im Fragebogen oder in deinem Bereich gibst, nutzen wir nur für die Zusammenarbeit mit dir.</li>
      </ul>

      <h2>3. Hosting und Server-Protokolle</h2>
      <p>Die Seite läuft bei Cloudflare, Inc. (101 Townsend St, San Francisco, CA 94107, USA) auf Cloudflare Workers, die Daten liegen in einer Cloudflare-D1-Datenbank. Beim Aufruf verarbeitet Cloudflare technisch nötige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browser-Kennung, um die Seite auszuliefern und vor Angriffen zu schützen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (sicherer, stabiler Betrieb). Mit Cloudflare besteht ein Vertrag zur Auftragsverarbeitung; Übermittlungen in die USA stützen sich auf das EU-US Data Privacy Framework und Standardvertragsklauseln.</p>
      <p>Die Adresse moncaj-agency.de wird von der STRATO GmbH (Otto-Ostrowski-Straße 7, 10249 Berlin) verwaltet und auf die Seite weitergeleitet. Dabei verarbeitet STRATO ebenfalls technisch nötige Verbindungsdaten.</p>

      <h2>4. Cookies</h2>
      <p>Wir setzen ausschließlich technisch notwendige Cookies, und zwar erst nach einer Anmeldung: für den Fragebogen, für den Talent-Bereich (Analyse, Kalender) und für den Admin-Bereich. Sie enthalten nur eine zufällige Sitzungskennung und laufen spätestens nach 30 Tagen ab. Rechtsgrundlage ist § 25 Abs. 2 Nr. 2 TDDDG und Art. 6 Abs. 1 lit. b DSGVO. Eine Einwilligung ist dafür nicht nötig.</p>

      <h2>5. Fragebogen</h2>
      <p>Den Fragebogen erreicht nur, wer von uns ein persönliches Passwort bekommen hat. Deine Antworten speichern wir in unserer Datenbank, um die Zusammenarbeit vorzubereiten und durchzuführen (Art. 6 Abs. 1 lit. b DSGVO). Nach der Abgabe wird dein Passwort gelöscht. Damit wir von der Abgabe erfahren, schickt dein Browser eine kurze Meldung ohne deine Antworten über den Dienst Web3Forms (web3forms.com) an unser Postfach; dabei wird technisch auch deine IP-Adresse übertragen.</p>

      <h2>6. Talent-Bereich und Admin-Bereich</h2>
      <p>Talente, mit denen wir zusammenarbeiten, bekommen einen eigenen Zugang. Dort sehen sie ihre Zahlen, Beiträge und unser Feedback und tragen Termine ein. Diese Daten verarbeiten wir zur Erfüllung unserer Vereinbarung (Art. 6 Abs. 1 lit. b DSGVO). Den Admin-Bereich nutzt nur unser Team.</p>

      <h2>7. Kontakt per E-Mail</h2>
      <p>Schreibst du uns eine E-Mail, verarbeiten wir deine Angaben, um deine Anfrage zu beantworten (Art. 6 Abs. 1 lit. b bzw. f DSGVO). Unser Postfach liegt bei der STRATO GmbH.</p>

      <h2>8. Links zu Instagram und TikTok</h2>
      <p>Auf unserer Seite verlinken wir unsere Profile bei Instagram (Meta Platforms Ireland Ltd.) und TikTok (TikTok Technology Ltd.). Das sind einfache Links, es wird nichts eingebettet und beim Besuch unserer Seite keine Daten an diese Dienste übertragen. Erst wenn du einen Link anklickst, gelangst du auf deren Seite, und dort gelten deren Datenschutzbestimmungen.</p>

      <h2>9. Speicherdauer</h2>
      <p>Wir speichern Daten nur so lange, wie es für den jeweiligen Zweck nötig ist oder gesetzliche Aufbewahrungspflichten es verlangen. Kommt keine Zusammenarbeit zustande, löschen wir Fragebogen-Antworten auf Wunsch sofort.</p>

      <h2>10. Deine Rechte</h2>
      <p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO). Schreib uns dafür einfach an <a href={`mailto:${KONTAKT}`}>{KONTAKT}</a>. Außerdem kannst du dich bei einer Datenschutz-Aufsichtsbehörde beschweren, zum Beispiel bei der Behörde deines Wohnorts.</p>
    </Rechtsseite>
  );
}
