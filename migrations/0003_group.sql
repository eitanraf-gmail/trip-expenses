-- Group version (up to 6 members). The app adds these columns by itself on first use
-- (functions/_store.js ensureSchema); this file is for reference / fresh local databases.
ALTER TABLE expenses ADD COLUMN parts TEXT NOT NULL DEFAULT '';    -- comma-separated member keys sharing an expense
ALTER TABLE expenses ADD COLUMN to_user TEXT NOT NULL DEFAULT '';  -- receiver of a transfer
