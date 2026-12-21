-- The pricing desk: land parcels sent for pricing, and what each one went through. Kept, never deleted.
CREATE TABLE pricing_requests (id TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TRIGGER pricing_requests_kept BEFORE DELETE ON pricing_requests BEGIN SELECT RAISE(ABORT, 'a pricing request is not deleted'); END;
CREATE TABLE pricing_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, request_id TEXT NOT NULL, data TEXT NOT NULL);
CREATE INDEX pricing_log_request ON pricing_log (request_id);
CREATE TRIGGER pricing_log_fixed_u BEFORE UPDATE ON pricing_log BEGIN SELECT RAISE(ABORT, 'history is not changed'); END;
CREATE TRIGGER pricing_log_fixed_d BEFORE DELETE ON pricing_log BEGIN SELECT RAISE(ABORT, 'history is not changed'); END;
