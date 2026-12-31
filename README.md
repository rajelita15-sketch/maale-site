# מעלה

אתר קונספט לחברת שירות מעליות בדיונית. HTML, CSS ו-JavaScript בלי שלב בנייה.

| קובץ | מה יש בו |
| --- | --- |
| `public/index.html` | ארבעת העמודים, התפריט והמעבר ביניהם |
| `public/motor.js` | המנוע בפתיחה (WebGL) |
| `public/live.js` | הצילומים החיים (WebGL) |
| `public/care.*` | שירות ותחזוקה |
| `public/works.*` | פרויקטים |
| `public/price.*` | הצעת מחיר. `collect()` מחזיר את מבנה הפנייה |
| `public/_headers` | כותרות אבטחה, ובקשה ממנועי חיפוש לא להציג את האתר |

הרצה מקומית: `npx wrangler d1 migrations apply maale --local` ואז `npx wrangler dev` (עם `PEPPER=...` בקובץ `.dev.vars`)

## מערכת הניהול

`src/worker.js` שומר את הבקשות מהטופס במסד נתונים D1 ומשרת את הפאנל ב-`/admin` (`public/admin.*`). מבנה הטבלאות ב-`migrations/`. המפתח `PEPPER` נשמר כסוד ב-Cloudflare ולא בקוד.

העלאה ל-Cloudflare: `npx wrangler deploy`

החברה, הטלפון, הפרויקטים והנתונים בדיוניים. התמונות נוצרו בבינה מלאכותית. בקשות מטופס הצעת המחיר נשמרות במערכת הניהול.
