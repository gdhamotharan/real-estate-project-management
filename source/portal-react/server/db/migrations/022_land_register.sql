-- The land register: parcels of opportunities (with survey numbers and their owners), owners, history, rules.
CREATE TABLE land_parcels (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TRIGGER land_parcels_kept BEFORE DELETE ON land_parcels BEGIN SELECT RAISE(ABORT, 'a parcel is not deleted'); END;
CREATE TABLE land_owners (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE land_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, parcel_id TEXT NOT NULL, data TEXT NOT NULL);
CREATE INDEX land_log_parcel ON land_log (parcel_id);
CREATE TRIGGER land_log_fixed_u BEFORE UPDATE ON land_log BEGIN SELECT RAISE(ABORT, 'history is not changed'); END;
CREATE TRIGGER land_log_fixed_d BEFORE DELETE ON land_log BEGIN SELECT RAISE(ABORT, 'history is not changed'); END;
CREATE TABLE land_settings (tenant TEXT PRIMARY KEY, data TEXT NOT NULL);
