-- Redaktionsplan (Admin-Bereich /admin). Nur neue Tabellen, bestehende bleiben unverändert.
CREATE TABLE IF NOT EXISTS redaktion (id TEXT PRIMARY KEY, u INTEGER NOT NULL, daten TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS redaktion_versuch (schluessel TEXT NOT NULL, zeit INTEGER NOT NULL);
