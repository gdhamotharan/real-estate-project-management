CREATE TABLE projects (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE project_log (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id TEXT NOT NULL REFERENCES projects (id),
  at TEXT NOT NULL, actor TEXT NOT NULL, step TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL
);
CREATE INDEX project_log_project ON project_log (project_id);
CREATE TRIGGER project_log_fixed BEFORE UPDATE ON project_log BEGIN SELECT RAISE(ABORT, 'project history cannot be changed'); END;
CREATE TRIGGER project_log_kept BEFORE DELETE ON project_log BEGIN SELECT RAISE(ABORT, 'project history cannot be changed'); END;
CREATE TRIGGER projects_kept BEFORE DELETE ON projects BEGIN SELECT RAISE(ABORT, 'a project is not deleted'); END;
