-- Run once in Cloudflare dashboard: D1 > trip-expenses > Console (paste & execute)

-- People who verified their email through Cloudflare Access and chose a display name
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  email      TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- A shared pot (e.g. "Poland trip"). Two members for now.
CREATE TABLE IF NOT EXISTS pots (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS members (
  pot_id    INTEGER NOT NULL REFERENCES pots(id),
  user_id   INTEGER NOT NULL REFERENCES users(id),
  role      TEXT    NOT NULL DEFAULT 'member', -- owner | member
  position  INTEGER NOT NULL,                  -- 0 = owner, 1 = partner (share_a refers to position 0)
  joined_at TEXT    NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (pot_id, user_id),
  UNIQUE (pot_id, position)
);

-- One-time invite links
CREATE TABLE IF NOT EXISTS invites (
  token      TEXT PRIMARY KEY,
  pot_id     INTEGER NOT NULL REFERENCES pots(id),
  created_by INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT    NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT    NOT NULL,
  used_by    INTEGER REFERENCES users(id),
  used_at    TEXT,
  revoked    INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS expenses (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  pot_id       INTEGER NOT NULL REFERENCES pots(id),
  date         TEXT    NOT NULL,                 -- YYYY-MM-DD (local trip date)
  time         TEXT    NOT NULL DEFAULT '',      -- HH:MM
  place        TEXT    NOT NULL DEFAULT '',
  kind         TEXT    NOT NULL DEFAULT 'expense', -- expense | transfer (payer -> other)
  payer        TEXT    NOT NULL,                 -- users.id as text
  currency     TEXT    NOT NULL DEFAULT 'PLN',   -- PLN | ILS
  amount_grosz INTEGER NOT NULL,                 -- amount * 100
  share_a      INTEGER NOT NULL DEFAULT 50,      -- % share of member position 0
  category     TEXT    NOT NULL DEFAULT 'אחר',
  method       TEXT    NOT NULL DEFAULT 'card',  -- card | cash
  description  TEXT    NOT NULL DEFAULT '',
  receipt_key  TEXT,                            -- R2 object key of the receipt photo (optional)
  created_by   TEXT    NOT NULL,
  created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_by   TEXT,
  updated_at   TEXT,
  deleted      INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_expenses_pot_date ON expenses(pot_id, date);

CREATE TABLE IF NOT EXISTS pot_settings (
  pot_id INTEGER NOT NULL REFERENCES pots(id),
  key    TEXT NOT NULL,
  value  TEXT NOT NULL,
  PRIMARY KEY (pot_id, key)
);
