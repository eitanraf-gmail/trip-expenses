# Make — שני תרחישים (Scenarios)

## 1. סיכום יומי במייל (22:30 שעון פולין)
1. **Cloudflare Zero Trust › Access › Service Auth › Create Service Token** — שם: `make`. שמור Client ID + Client Secret.
2. באפליקציית Access של trip-expenses הוסף Policy: Action = **Service Auth**, Include = Service Token `make`.
3. ב-Pages › Settings › Variables: `MAKE_CLIENT_ID` = ה-Client ID (מאפשר ל-Make קריאה בלבד).
4. ב-Make: Scenario חדש
   - **Schedule:** Every day, 22:30, Time zone Europe/Warsaw.
   - **HTTP › Make a request:** GET `https://<your-app>.pages.dev/api/summary?date=today`
     Headers: `CF-Access-Client-Id: <id>` , `CF-Access-Client-Secret: <secret>` · Parse response: Yes.
   - **Filter:** `day.count` > 0 (לא לשלוח ביום בלי הוצאות).
   - **Gmail › Send an email:** To = שני המיילים, Subject = `קופה משותפת — {{day.date}}`, Content = `{{text}}`.

## 2. שיקוף כל הוצאה ל-Google Sheets
1. ב-Make: **Webhooks › Custom webhook** → העתק את ה-URL.
2. ב-Pages › Settings › Variables: `MAKE_WEBHOOK_URL` = ה-URL.
3. המשך התרחיש: **Google Sheets › Add a row** לגיליון עם עמודות:
   event, id, date, time, place, payer, amount_pln, share_a, category, method, description, by
   (מיפוי: `event`, `expense.id`, `expense.date` ... , `by`).
   ה-Webhook נשלח ביצירה, עדכון ומחיקה — כך שהגיליון הוא יומן שינויים מלא.

> מכסת פעולות: כל ריצה = 2–3 פעולות. לשני משתמשים ל-4 ימים זה עשרות בודדות.
