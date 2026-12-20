-- The organization's own roles and tasks: roles an administrator adds, what each role must hold, and the tasks steps are chosen from.
CREATE TABLE catalogue (tenant TEXT NOT NULL, kind TEXT NOT NULL, code TEXT NOT NULL, data TEXT NOT NULL, PRIMARY KEY (tenant, kind, code));
