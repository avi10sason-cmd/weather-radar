# מכ"ם מזג אוויר

אפליקציית מזג אוויר בעברית בקובץ HTML אחד: מכ"ם גשם, עננים, רוח, טמפרטורה ותחזית.

**האתר:** https://avi10sason-cmd.github.io/weather-radar/

## בנייה

    npm install
    npm run build

נוצר הקובץ `weather.html`, שנפתח ישירות בדפדפן (הוא לא נשמר ב־git).

- `src/app.html`: האפליקציה
- `src/build.js`: מאחד את האפליקציה, Leaflet ונתוני המפה לקובץ אחד
- `src/geo.json`: גבולות, אגמים וערים, נוצר על ידי `src/geo.js` מנתוני Natural Earth

נתונים: RainViewer (מכ"ם), Open-Meteo (תחזית), Natural Earth (מפה בסיסית), OpenFreeMap / OpenStreetMap (רחובות). אין צורך במפתחות.

## אתר

הבנייה יוצרת גם את `dist/`, אותה אפליקציה כאתר שאפשר להוסיף למסך הבית. כל דחיפה ל־`main` מפרסמת אותו ב־GitHub Pages דרך הענף `gh-pages` (`.github/workflows/pages.yml`).

`src/nowcast.js` מעריך גשם בשעה הקרובה לפי תנועת הגשם בתמונות המכ"ם האחרונות.

`src/street.js` הוא עיצוב מפת הרחובות, שנטענת רק בזום קרוב.

## התראות גשם

`alerts/check.mjs` רץ כל כמה דקות ב־GitHub Actions (`.github/workflows/rain-alerts.yml`) ושולח הודעה לטלפון כשגשם מתקרב. ההגדרה נעשית באתר, בכתובת שמסתיימת ב־`#alerts`. המיקום ופרטי הטלפון נשמרים רק ב־secret בשם `RAIN_ALERT`, והלוגים לא מציגים אותם.
