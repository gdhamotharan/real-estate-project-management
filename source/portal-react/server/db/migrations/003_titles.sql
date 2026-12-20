-- Recorded ownership transfers. Entries are withdrawn, never deleted, and every step is logged.
CREATE TABLE title_instruments (
  id TEXT PRIMARY KEY,
  property_id TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX title_instruments_property ON title_instruments (property_id);

CREATE TABLE title_history (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  instrument_id TEXT NOT NULL REFERENCES title_instruments (id),
  property_id TEXT NOT NULL,
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  comment TEXT NOT NULL
);

CREATE TRIGGER title_history_no_update BEFORE UPDATE ON title_history
BEGIN SELECT RAISE(ABORT, 'title history cannot be changed'); END;
CREATE TRIGGER title_history_no_delete BEFORE DELETE ON title_history
BEGIN SELECT RAISE(ABORT, 'title history cannot be deleted'); END;
CREATE TRIGGER title_instruments_no_delete BEFORE DELETE ON title_instruments
BEGIN SELECT RAISE(ABORT, 'an ownership entry is withdrawn, not deleted'); END;
