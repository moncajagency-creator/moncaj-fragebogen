CREATE TABLE IF NOT EXISTS durchgang (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  pw_hash TEXT,
  pw_salt TEXT,
  status TEXT NOT NULL DEFAULT 'entwurf', -- entwurf | aktiv | abgeschlossen | deaktiviert
  erstellt INTEGER NOT NULL,
  aktiviert INTEGER,
  abgegeben INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS ein_aktiver ON durchgang(status) WHERE status = 'aktiv';
CREATE TABLE IF NOT EXISTS sitzung (
  token_hash TEXT PRIMARY KEY,
  durchgang_id TEXT NOT NULL,
  laeuft_ab INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS versuch (
  schluessel TEXT NOT NULL,
  zeit INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS versuch_idx ON versuch(schluessel, zeit);
CREATE TABLE IF NOT EXISTS antwort (
  durchgang_id TEXT PRIMARY KEY,
  daten TEXT NOT NULL,
  zeit INTEGER NOT NULL
);
