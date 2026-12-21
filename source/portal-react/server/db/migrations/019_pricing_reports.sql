-- Issued land assessment reports: each version keeps the data it was made from, and is never changed.
CREATE TABLE pricing_reports (request_id TEXT NOT NULL, version INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (request_id, version));
CREATE TRIGGER pricing_reports_fixed_u BEFORE UPDATE ON pricing_reports BEGIN SELECT RAISE(ABORT, 'an issued report is not changed'); END;
CREATE TRIGGER pricing_reports_fixed_d BEFORE DELETE ON pricing_reports BEGIN SELECT RAISE(ABORT, 'an issued report is not changed'); END;
