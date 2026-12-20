-- The plan of a project: charter, land, activities, schedule links, baselines, budget, risks and the other registers.
-- Kept whole, one record for each project. The history is added to and never changed.
CREATE TABLE plans (project_id TEXT PRIMARY KEY REFERENCES projects (id), data TEXT NOT NULL);
CREATE TABLE plan_log (
  seq INTEGER PRIMARY KEY AUTOINCREMENT, project_id TEXT NOT NULL REFERENCES projects (id),
  at TEXT NOT NULL, actor TEXT NOT NULL, area TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL DEFAULT ''
);
CREATE INDEX plan_log_project ON plan_log (project_id, seq);
CREATE TRIGGER plan_log_keep BEFORE UPDATE ON plan_log BEGIN SELECT RAISE(ABORT, 'The history of a plan is not changed'); END;
CREATE TRIGGER plan_log_stay BEFORE DELETE ON plan_log BEGIN SELECT RAISE(ABORT, 'The history of a plan is not removed'); END;
