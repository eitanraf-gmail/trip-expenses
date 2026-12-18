# trip-expenses-group — קופה קבוצתית לטיול · Group Trip Wallet

Group version (up to 6 people) of [trip-expenses](https://github.com/eitanraf-gmail/trip-expenses). Separate app, database, storage and link.

**עברית.** אפליקציית ווב לטלפון (PWA) לקבוצה של עד 6 אנשים בטיול:
- כל אחד מצטרף מהטלפון שלו דרך לינק הזמנה אחד (תקף 7 ימים, עד 6 חברים).
- כל אחד רושם מה ששילם — רק תיעוד, בלי חלוקה ברישום. רק מי שרשם (או המנהל) יכול לערוך או למחוק; הכול מתועד.
- לשונית "איזון": הסה"כ מתחלק שווה בין כל החברים → מי מעביר למי.
- העברה בין חברים (מי העביר למי) מאזנת את היתרה ואינה עלות.
- יתרה לכל אחד בכל מטבע (זלוטי, יורו, דולר, שקל), והבא/ה בתור לשלם.
- תיעוד יומי, עלות אישית, קבלות עם קריאת AI, מרכז בקרה.
- סגירה: יתרות מומרות לשקלים לפי שער מוסכם → מספר מינימלי של העברות.

**English.** A mobile web app (PWA) for a group of up to 6 travellers:
- One multi-use invite link (7 days, max 6 members).
- Each member records what they paid (no split at entry). Only the recorder (or the admin) may edit or delete; everything is logged.
- "Balance" tab: the total is divided equally among all members → who pays whom.
- Member-to-member transfers settle balances and are never a cost.
- Per-member balance per currency (PLN, EUR, USD, ILS) and "who pays next".
- Daily view, personal cost, AI receipt reading, audit log.
- Settlement: balances converted to ILS at agreed rates → a short list of transfers (at most n−1).

**Stack:** Cloudflare Pages + Functions · D1 · R2 · Workers AI · Cloudflare Access

## Docs
- [docs/SPEC.md](docs/SPEC.md): specification and decision log.
- [docs/SECURITY.md](docs/SECURITY.md): security and privacy review.
- [AGENTS.md](AGENTS.md): rules for coding agents.

## Setup (Cloudflare)
1. **D1** database `trip-expenses-group`. Run `migrations/0001_init.sql`. Later columns are added automatically.
2. **R2** bucket `trip-expenses-group-receipts`.
3. **Pages** project `trip-expenses-group`, connected to this repo:
   - Build output directory: `public`.
   - Bindings: `DB` (D1), `RECEIPTS` (R2), `AI` (Workers AI).
   - Variables: `ADMIN_EMAIL`, `ACCESS_AUD`, `ACCESS_TEAM_DOMAIN`.
4. **Access** self-hosted application on the new Pages domain. Policy: Allow, verified email, 24h session.
5. The admin creates a pot and sends the invite link to the group.

## Local development
```bash
npm install
npm run setup:local   # wrangler.toml + .dev.vars from the examples (not committed)
npm run db:local
npm run dev
npm test
```
`DEV_USER_EMAIL` in `.dev.vars` skips login, on localhost only. Header `x-dev-as: <email>` acts as another user.

No real emails or secrets in this repo: they are set as Cloudflare variables.
