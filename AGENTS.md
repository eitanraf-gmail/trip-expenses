# Instructions for coding agents (Claude Code, Codex, any other)

This repo is worked on from several places: Claude Code on the phone (cloud), Claude Code / Codex in VS Code,
and Codex cloud. **GitHub is the single source of truth.** Always `git pull` before starting and push when done.

## Context
- Read `docs/SPEC.md` first: product decisions and their reasons. Do not reverse a decision there without asking.
- UI language: Hebrew, RTL, mobile-first. Up to 6 members per pot (`MAX_MEMBERS` in `functions/_store.js`).
- Add a line to the "יומן" section of `docs/SPEC.md` for every meaningful change (date — what and why).

## Rules
- Money is integer minor units (`amount_grosz`). Never use floats for stored amounts.
- Currencies are separate ledgers (PLN, EUR, USD, ILS). They meet only in `settleILS`, with an agreed rate per currency.
- Every expense stores its participants explicitly in `parts`; never treat an empty list as "current members".
- `kind = transfer` moves balance only; it is never a cost.
- Business logic lives in `functions/_lib.js` (pure, tested). Endpoints stay thin.
- Run `npm test` before every commit; add a test for every change in `_lib.js`.
- Schema changes: new file `migrations/000N_*.sql` (never edit an applied migration) + note in README.
- No secrets or real emails in git: they go to Cloudflare Pages variables.
- Never commit `wrangler.toml`: production bindings are set in the Pages dashboard; a committed one overrides them.

## Run
`npm install && npm run setup:local && npm run db:local && npm run dev` → http://localhost:8788

- לפני כל commit: `npm run stamp` (מעדכן public/version.json — מספר הגרסה שמוצג בלשונית בקרה).
