-- Transaction data rooms. The access history is append-only; rooms are closed, not deleted.
CREATE TABLE data_rooms (
  id TEXT PRIMARY KEY,
  property_id TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX data_rooms_property ON data_rooms (property_id);

CREATE TABLE data_room_log (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  room_id TEXT NOT NULL REFERENCES data_rooms (id),
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  detail TEXT NOT NULL
);

CREATE TRIGGER data_room_log_no_update BEFORE UPDATE ON data_room_log
BEGIN SELECT RAISE(ABORT, 'access history cannot be changed'); END;
CREATE TRIGGER data_room_log_no_delete BEFORE DELETE ON data_room_log
BEGIN SELECT RAISE(ABORT, 'access history cannot be deleted'); END;
CREATE TRIGGER data_rooms_no_delete BEFORE DELETE ON data_rooms
BEGIN SELECT RAISE(ABORT, 'a data room is closed, not deleted'); END;
