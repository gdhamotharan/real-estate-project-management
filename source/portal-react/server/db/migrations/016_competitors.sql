-- Competing projects of an organization, each with its dated surveys. A project is not deleted.
CREATE TABLE competitors (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TRIGGER competitors_kept BEFORE DELETE ON competitors BEGIN SELECT RAISE(ABORT, 'a competitor is not deleted'); END;
