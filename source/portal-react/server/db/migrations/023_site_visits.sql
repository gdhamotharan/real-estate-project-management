-- Site visits of lands (server/siteVisits.js). Kept, never deleted; each keeps its history inside.
CREATE TABLE site_visits (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TRIGGER site_visits_kept BEFORE DELETE ON site_visits BEGIN SELECT RAISE(ABORT, 'a site visit is not deleted'); END;
