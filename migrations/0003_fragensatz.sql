-- Jeder Durchgang kann einen eigenen Fragensatz haben (Standard: Einstieg)
ALTER TABLE durchgang ADD COLUMN fragen_id TEXT NOT NULL DEFAULT 'standard';
