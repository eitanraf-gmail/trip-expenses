# Make — תרחיש לילי אחד (00:00 שעון פולין)

מה הוא עושה, כל לילה:
1. מושך את סיכום היום שהסתיים (`/api/summary?date=yesterday`).
2. מושך עותק מלא של כל הרשומות (`/api/export?format=json`).
3. מנקה את הגיליון ומכניס את כל השורות מחדש — כך גם עריכות ומחיקות מימים קודמים מתעדכנות.
4. שולח לאיתן מייל אישור: סיכום היום + כמה שורות נכתבו לגיליון.

עלות: כ-6 פעולות ללילה, לא תלוי בכמות ההוצאות. 5 לילות ≈ 30 מתוך 1,000.

## הכנה ב-Cloudflare (פעם אחת)
1. Zero Trust › Access › Service Auth › **Create Service Token** — שם `make`. לשמור Client ID + Client Secret.
2. Access › Applications › trip-expenses › Policies › **Add a policy**: Action = **Service Auth**, Include = Service Token `make`.
3. Pages › trip-expenses › Settings › Variables: `MAKE_CLIENT_ID` = ה-Client ID (נותן ל-Make קריאה בלבד). Retry deployment.

## הכנה ב-Google Sheets
גיליון חדש בשם `trip-expenses`, לשונית `data`. שורה 1 — כותרות (ה-`header` מה-API):
`id, תאריך, שעה, מקום, סוג, שילם / נתן, מטבע, סכום, חלק איתן %, חלק אורלי %, קטגוריה, אמצעי, תיאור`

## התרחיש ב-Make
| # | מודול | הגדרה |
|---|---|---|
| ⏰ | Schedule | Every day · 00:00 · Time zone: Europe/Warsaw |
| 1 | HTTP › Make a request | GET `https://<app>/api/summary?date=yesterday` · Headers: `CF-Access-Client-Id`, `CF-Access-Client-Secret` · Parse response: Yes |
| 2 | HTTP › Make a request | GET `https://<app>/api/export?format=json` · אותם Headers · Parse response: Yes |
| 3 | Google Sheets › Clear values from a range | Range: `data!A2:M` |
| 4 | Google Sheets › Bulk Add Rows (Advanced) | Range `data!A2` · Rows: `{{2.data.rows}}` (מערך של מערכים) |
| 5 | Gmail › Send an email | To: המייל של איתן · Subject: `קופה משותפת ✓ {{1.data.day.date}}` · Content: ראה למטה |

תוכן המייל:
```
{{1.data.text}}

הגיליון עודכן: {{2.data.count}} רשומות.
```

**התראה על כשל:** בהגדרות התרחיש (Scenario settings) להשאיר מופעל שליחת מייל על שגיאה — אם לילה אחד לא רץ, תקבל מייל מ-Make במקום מייל האישור.

> שמות המודולים ב-Make עשויים להשתנות מעט (למשל "Bulk Add Rows"). אם המודול מבקש מבנה אחר, ה-API מחזיר גם `records` (מערך אובייקטים לפי שם עמודה).
> Webhook לכל הוצאה (`MAKE_WEBHOOK_URL`) עדיין נתמך בקוד אבל **לא בשימוש** — הוחלף בריצה הלילית כדי לחסוך קרדיטים.
