-- The pricing desk's settings for each organization (its status mapping), and each import of the team's workbook.
CREATE TABLE pricing_settings (tenant TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE pricing_imports (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TRIGGER pricing_imports_kept BEFORE DELETE ON pricing_imports BEGIN SELECT RAISE(ABORT, 'an import batch is kept'); END;
