# trip-expenses — קופה משותפת לטיול

אפליקציית ווב (מובייל) לשני משתמשים: תיעוד הוצאות, יתרה יומית, עלות אישית וסגירת חשבון.
אפיון והחלטות: [docs/SPEC.md](docs/SPEC.md) · אוטומציות Make: [make/README.md](make/README.md)

**Stack:** Cloudflare Pages + Pages Functions · D1 · Cloudflare Access · Make (אופציונלי)

## התקנה — הכול מהטלפון, פעם אחת (~20 דק')

### 1. מסד נתונים (D1)
1. dash.cloudflare.com › Storage & Databases › **D1** › Create › שם: `trip-expenses`.
2. בתוך ה-DB › **Console** › הדבק את כל `migrations/0001_init.sql` › Execute.

### 2. אתר (Pages)
1. Workers & Pages › Create › **Pages** › Connect to Git › בחר את ה-repo `trip-expenses`.
2. Framework: None · Build command: ריק · Build output directory: `public` › Deploy.
3. Settings › **Bindings** › Add › D1 database › Variable name: `DB` › database: `trip-expenses`.
4. Settings › **Variables and Secrets** (Production):
   - `USERS` = `[{"key":"eitan","name":"איתן","email":"<המייל שלך>"},{"key":"orly","name":"אורלי","email":"<המייל של אורלי>"}]`
   - `ACCESS_TEAM_DOMAIN` = `<team>.cloudflareaccess.com` (שלב 3)
   - `ACCESS_AUD` = Application Audience tag (שלב 3)
5. Deployments › Retry deployment (כדי שההגדרות ייכנסו).

### 3. הזדהות (Access)
1. Zero Trust › Settings › Authentication › ודא ש-**One-time PIN** פעיל.
2. Access › Applications › Add › **Self-hosted** › Domain: `trip-expenses.pages.dev` (ועוד אחד: `*.trip-expenses.pages.dev` לתצוגות מקדימות).
3. Policy: Action **Allow** › Include › **Emails** › שני המיילים.
4. בהגדרות האפליקציה העתק **Application Audience (AUD) Tag** → `ACCESS_AUD`. שם הצוות מופיע ב-Zero Trust › Settings › Custom Pages → `ACCESS_TEAM_DOMAIN`.

### 4. שליחה לאורלי
שולחים את `https://trip-expenses.pages.dev`. היא מזינה את הג'ימייל שלה, מקבלת קוד, ונכנסת. מומלץ "הוסף למסך הבית".

## פיתוח מקומי (VS Code)
```bash
npm install
npm run setup:local   # creates wrangler.toml + .dev.vars from the examples
npm run db:local
npm run dev        # http://localhost:8788
npm test           # בדיקות חישוב
```

## API
| Method | Path | |
|---|---|---|
| GET | /api/me | המשתמש המחובר |
| GET/POST | /api/expenses | רשימה / הוספה (`kind`: expense/transfer, `currency`: PLN/ILS) |
| PUT/DELETE | /api/expenses/:id | עריכה / מחיקה רכה |
| GET | /api/balance | יתרות לפי מטבע, הבא בתור, סגירה |
| GET | /api/summary[?date=today] | סיכום יומי (+ טקסט למייל) |
| GET | /api/report | עלות לכל משתמש לפי קטגוריה |
| PUT | /api/settings | `rate` — שער מוסכם לסגירה |
| GET | /api/export | CSV |
