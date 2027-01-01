-- Analyse-Seite für Talente (/analyse) und Verwaltung (/admin/analyse). Nur neue Tabellen, bestehende bleiben unverändert.
CREATE TABLE IF NOT EXISTS talent (id TEXT PRIMARY KEY, name TEXT NOT NULL, pw_hash TEXT, aktiv INTEGER NOT NULL DEFAULT 1, erstellt INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS talent_pw ON talent(pw_hash);
CREATE TABLE IF NOT EXISTS talent_sitzung (token_hash TEXT PRIMARY KEY, talent_id TEXT NOT NULL, laeuft_ab INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS analyse (id TEXT PRIMARY KEY, talent_id TEXT NOT NULL, art TEXT NOT NULL, u INTEGER NOT NULL, daten TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS analyse_talent ON analyse(talent_id, art);
