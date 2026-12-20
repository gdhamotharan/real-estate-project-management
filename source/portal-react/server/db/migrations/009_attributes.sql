-- Skills, certifications and special features of people, as entity-attribute-value tables.
CREATE TABLE attribute_definitions (
  code TEXT PRIMARY KEY, tenant TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL,
  value_type TEXT NOT NULL, choices TEXT NOT NULL DEFAULT '[]', has_expiry INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE person_attributes (
  id INTEGER PRIMARY KEY AUTOINCREMENT, tenant TEXT NOT NULL, person TEXT NOT NULL,
  definition TEXT NOT NULL REFERENCES attribute_definitions (code),
  value TEXT NOT NULL DEFAULT '', valid_from TEXT NOT NULL DEFAULT '', valid_to TEXT NOT NULL DEFAULT '', reference TEXT NOT NULL DEFAULT ''
);
CREATE INDEX person_attributes_person ON person_attributes (tenant, person);
