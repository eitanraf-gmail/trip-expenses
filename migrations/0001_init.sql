-- Run once in Cloudflare dashboard: D1 > trip-expenses > Console (paste & execute)
CREATE TABLE IF NOT EXISTS expenses (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  date         TEXT    NOT NULL,              -- YYYY-MM-DD (local trip date)
  time         TEXT    NOT NULL DEFAULT '',   -- HH:MM
  place        TEXT    NOT NULL DEFAULT '',   -- where (shop / restaurant / city)
  kind         TEXT    NOT NULL DEFAULT 'expense', -- expense | transfer (payer -> other)
  payer        TEXT    NOT NULL,              -- user key from USERS (for transfer: who gave)
  currency     TEXT    NOT NULL DEFAULT 'PLN', -- PLN | ILS
  amount_grosz INTEGER NOT NULL,              -- amount * 100 (grosz / agorot)
  share_a      INTEGER NOT NULL DEFAULT 50,   -- % share of USERS[0]; USERS[1] = 100 - share_a
  category     TEXT    NOT NULL DEFAULT 'אחר',
  method       TEXT    NOT NULL DEFAULT 'card', -- card | cash
  description  TEXT    NOT NULL DEFAULT '',
  created_by   TEXT    NOT NULL,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_by   TEXT,
  updated_at   TEXT,
  deleted      INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
