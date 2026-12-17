# Security & privacy review — 2026-12-16

Scope: code in this repo + the Cloudflare setup described in docs/SPEC.md. Not tested: the live site (behind Access, not reachable from the review environment).

## In place
- Login: Cloudflare Access (email OTP / Google). Every /api call re-verifies the Access JWT (signature, audience, expiry) — the API refuses calls that bypass Access (e.g. preview URLs).
- Authorization: per pot; only members (or the read-only Make service token) can read/write. Only ADMIN_EMAIL can create pots.
- Invites: 192-bit random token, expires, single use (atomic claim), max 2 members.
- XSS: all user text is escaped before it enters HTML.
- SQL: parameterised queries only.
- Files: R2 private; key must belong to the pot; type allow-list (jpg/png/webp/pdf), size limits, PDF magic check; served with nosniff. Files linked to a record cannot be deleted.
- Secrets/emails: in Cloudflare variables, not in code. .dev.vars and wrangler.toml are git-ignored.
- Audit trail: every change logged (בקרה); deletes are soft.

## Added in this review
- Origin check on every non-GET API call (blocks cross-site form posts).
- DEV_USER_EMAIL (login bypass for local dev) refused on any non-local host.
- Security headers on pages (public/_headers): CSP, frame-ancestors none, nosniff, no-referrer, HSTS, Permissions-Policy.

## Open — owner decisions
1. Repo is Public: 5 commits carry the owner's personal email as author; docs show first names and the trip. Options: make the repo private, or accept.
2. Access policy "Everyone": any person can pass the login screen (they then see nothing — no pot). Tighter: allow only the two emails (needs the partner's email in Access).
3. Third parties that see data: Cloudflare (hosting, D1, R2, Workers AI scans receipts), Make + Google Sheets (nightly export). Receipts may hold card digits/names.
4. Make service token: keep its secret only in Make; rotate if leaked.
5. No rate limit on uploads/AI scans (members only; low risk).
6. Soft-deleted records and logs are kept indefinitely; no data-retention/erase step after the trip.
