-- Sub-type per expense (e.g. טיסות → מושבים). The app adds this column by itself on first use
-- (functions/_store.js ensureSchema); this file is for reference / fresh local databases.
ALTER TABLE expenses ADD COLUMN sub TEXT NOT NULL DEFAULT '';
ALTER TABLE expenses ADD COLUMN leg TEXT NOT NULL DEFAULT '';
ALTER TABLE expenses ADD COLUMN use_date TEXT NOT NULL DEFAULT '';
ALTER TABLE expenses ADD COLUMN booking TEXT NOT NULL DEFAULT '';
ALTER TABLE expenses ADD COLUMN status TEXT NOT NULL DEFAULT 'paid';
