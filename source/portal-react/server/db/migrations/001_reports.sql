-- Properties registered through the portal (the sample properties are seeded in code).
CREATE TABLE properties (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);

CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  property_id TEXT NOT NULL,
  status TEXT NOT NULL,
  revision INTEGER NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX reports_property ON reports (property_id);

CREATE TABLE report_history (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  report_id TEXT NOT NULL REFERENCES reports (id),
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  comment TEXT NOT NULL
);

-- The history is append-only.
CREATE TRIGGER report_history_no_update BEFORE UPDATE ON report_history
BEGIN SELECT RAISE(ABORT, 'report history cannot be changed'); END;
CREATE TRIGGER report_history_no_delete BEFORE DELETE ON report_history
BEGIN SELECT RAISE(ABORT, 'report history cannot be deleted'); END;

-- A finalized report keeps its content. Only its status may move to Superseded.
CREATE TRIGGER reports_final_is_fixed BEFORE UPDATE ON reports
WHEN OLD.status = 'Finalized' AND NEW.status <> 'Superseded'
BEGIN SELECT RAISE(ABORT, 'a finalized report cannot be changed'); END;
CREATE TRIGGER reports_no_delete BEFORE DELETE ON reports
WHEN OLD.status IN ('Finalized', 'Superseded')
BEGIN SELECT RAISE(ABORT, 'a finalized report cannot be deleted'); END;
