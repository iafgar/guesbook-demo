-- Schema inicial del libro de visitas (D1 / SQLite).

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  homepage TEXT,
  location TEXT,
  mood TEXT NOT NULL DEFAULT 'feliz'
    CHECK (mood IN ('feliz', 'nostalgico', 'gracioso', 'neutral')),
  body TEXT NOT NULL,
  -- Solo se guarda un hash de la IP, nunca la IP en claro.
  ip_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE INDEX IF NOT EXISTS idx_messages_created_at
  ON messages(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_ip_hash
  ON messages(ip_hash, created_at DESC);
