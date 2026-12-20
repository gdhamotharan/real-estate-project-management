-- Photos taken on site visits. The file is kept as uploaded: its SHA-256 was checked against the one the phone recorded.
CREATE TABLE field_photos (id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects (id), visit_id TEXT NOT NULL, data TEXT NOT NULL, content BLOB NOT NULL);
CREATE INDEX field_photos_visit ON field_photos (project_id, visit_id);
CREATE TRIGGER field_photos_kept BEFORE DELETE ON field_photos BEGIN SELECT RAISE(ABORT, 'a site photo is not deleted'); END;
CREATE TRIGGER field_photos_fixed BEFORE UPDATE OF content ON field_photos BEGIN SELECT RAISE(ABORT, 'a site photo cannot be changed'); END;
