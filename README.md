# trip-expenses — קופה משותפת לטיול · Shared Trip Wallet

**Case study:** [עברית](docs/portfolio/index.html) · [English](docs/portfolio/index.en.html)

<p>
<img src="docs/portfolio/img/01-home.png" width="200" alt="balance">
<img src="docs/portfolio/img/06-booking.png" width="200" alt="booking">
<img src="docs/portfolio/img/07-close.png" width="200" alt="settle">
<img src="docs/portfolio/img/09-log.png" width="200" alt="audit log">
</p>

**עברית.** אפליקציית ווב לטלפון (PWA) לשני אנשים בטיול:
- רישום הוצאות בזלוטי, ביורו, בדולר ובשקלים, כל מטבע ביתרה נפרדת.
- קריאת קבלות (תמונה או PDF) בעזרת AI.
- יתרה מתעדכנת: מי חייב למי.
- דוח יומי, עלות אישית ושיוך להזמנות.
- סגירת חשבון בהעברה אחת בשקלים, לפי שער מוסכם.

**English.** A mobile web app (PWA) for two travellers:
- Expenses in PLN, EUR, USD and ILS, with a separate ledger for each currency.
- AI receipt reading (image or PDF).
- A live "who owes whom" balance.
- A daily view, personal cost reports and booking cards.
- Settlement as a single ILS transfer at an agreed rate.

**Stack:** Cloudflare Pages + Functions · D1 · R2 · Workers AI · Cloudflare Access · Make (nightly summary, being set up)

## Docs
- [docs/SPEC.md](docs/SPEC.md): specification and decision log.
- [docs/SECURITY.md](docs/SECURITY.md): security and privacy review.
- [make/README.md](make/README.md): Make automations.
- [AGENTS.md](AGENTS.md): rules for coding agents. For example, run `npm run stamp` before each commit.

## Setup (Cloudflare)
1. **D1** database `trip-expenses`. Run `migrations/0001_init.sql`. Later columns and tables are added automatically.
2. **R2** bucket for receipts.
3. **Pages** project connected to this repo:
   - Build output directory: `public`.
   - Bindings: `DB` (D1), `RECEIPTS` (R2), `AI` (Workers AI).
   - Variables: `ADMIN_EMAIL`, `ACCESS_AUD`, `ACCESS_TEAM_DOMAIN`.
   - Optional variables: `MAKE_CLIENT_ID`, `AI_MODEL`, `AI_TEXT_MODEL`.
4. **Access** self-hosted application on the Pages domain:
   - Policy: Allow, verified email (one-time PIN / Google), 24h session.
   - The app verifies the Access JWT on every API call, and authorizes per pot.
5. The admin creates a pot and sends the partner a one-time invite link.

## Local development
```bash
npm install
npm run setup:local   # wrangler.toml + .dev.vars from the examples (not committed)
npm run db:local
npm run dev
npm test
```
`DEV_USER_EMAIL` in `.dev.vars` skips login. It only works on localhost.

No real emails or secrets in this repo: they are set as Cloudflare variables.
