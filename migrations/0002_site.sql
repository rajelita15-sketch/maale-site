-- כל שמירה באתר היא גרסה חדשה, והאחרונה היא מה שמוצג. כך אפשר לחזור אחורה
CREATE TABLE versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL,
  what TEXT NOT NULL,
  data TEXT NOT NULL
);
-- קובצי התמונות עצמם שמורים ב-KV
CREATE TABLE photos (
  id TEXT PRIMARY KEY,
  at INTEGER NOT NULL
);
