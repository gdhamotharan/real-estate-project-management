-- Users' own document templates, and the details saved for each property and document type.
CREATE TABLE doc_templates (
  id TEXT PRIMARY KEY,
  data TEXT NOT NULL
);

CREATE TABLE drafts (
  key TEXT PRIMARY KEY,
  data TEXT NOT NULL
);
