-- Einladungslinks für die Analyse-Seite: Talent legt sein eigenes Passwort fest. Nur neue Tabelle.
CREATE TABLE IF NOT EXISTS talent_einladung (token_hash TEXT PRIMARY KEY, talent_id TEXT NOT NULL, laeuft_ab INTEGER NOT NULL);
