-- Land opportunities and what happened to each. Kept, never deleted; history never changed.
CREATE TABLE opportunities (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TRIGGER opportunities_kept BEFORE DELETE ON opportunities BEGIN SELECT RAISE(ABORT, 'an opportunity is not deleted'); END;
CREATE TABLE opportunity_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, opportunity_id TEXT NOT NULL, data TEXT NOT NULL);
CREATE INDEX opportunity_log_id ON opportunity_log (opportunity_id);
CREATE TRIGGER opportunity_log_fixed_u BEFORE UPDATE ON opportunity_log BEGIN SELECT RAISE(ABORT, 'history is not changed'); END;
CREATE TRIGGER opportunity_log_fixed_d BEFORE DELETE ON opportunity_log BEGIN SELECT RAISE(ABORT, 'history is not changed'); END;
