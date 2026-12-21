-- Site photos of pricing requests, kept as sent.
CREATE TABLE pricing_photos (id TEXT PRIMARY KEY, request_id TEXT NOT NULL, data TEXT NOT NULL, content BLOB NOT NULL);
CREATE TRIGGER pricing_photos_kept BEFORE DELETE ON pricing_photos BEGIN SELECT RAISE(ABORT, 'a site photo is not deleted'); END;
CREATE TRIGGER pricing_photos_fixed BEFORE UPDATE ON pricing_photos BEGIN SELECT RAISE(ABORT, 'a site photo is kept as sent'); END;
