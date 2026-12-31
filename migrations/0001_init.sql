CREATE TABLE requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  kind TEXT NOT NULL,
  address TEXT NOT NULL,
  floors INTEGER NOT NULL,
  lifts INTEGER NOT NULL,
  needs TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL,
  best_time TEXT NOT NULL DEFAULT '',
  quote TEXT NOT NULL DEFAULT '{"lines":[],"note":""}',
  edit_key TEXT UNIQUE,
  demo INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX requests_created ON requests (created_at DESC);
CREATE TABLE events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  request_id INTEGER NOT NULL,
  at INTEGER NOT NULL,
  type TEXT NOT NULL,
  text TEXT NOT NULL
);
CREATE INDEX events_request ON events (request_id, at);
CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE sessions (hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
