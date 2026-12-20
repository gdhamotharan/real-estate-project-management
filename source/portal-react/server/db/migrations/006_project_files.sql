CREATE TABLE project_files (id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects (id), data TEXT NOT NULL, content BLOB NOT NULL);
CREATE INDEX project_files_project ON project_files (project_id);
CREATE TRIGGER project_files_kept BEFORE DELETE ON project_files BEGIN SELECT RAISE(ABORT, 'a document is withdrawn, not deleted'); END;
CREATE TRIGGER project_files_content_fixed BEFORE UPDATE OF content ON project_files BEGIN SELECT RAISE(ABORT, 'a stored document cannot be changed'); END;
