import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "הצהרת נגישות" };

export default function AccessibilityPage() {
  return (
    <LegalPage title="הצהרת נגישות">
      <p>[טקסט זמני] האתר נבנה בשאיפה לעמוד בתקן WCAG 2.1 ברמה AA ובתקן הישראלי 5568.</p>
      <h2>מה עשינו באתר</h2>
      <ul className="list-disc space-y-2 ps-6">
        <li>ניווט מלא במקלדת ומיקוד נראה לעין</li>
        <li>תוויות לכל שדה בטפסים והודעות שגיאה כתובות</li>
        <li>ניגודיות צבעים בין טקסט לרקע</li>
        <li>כיבוד הגדרת &quot;הפחתת תנועה&quot; של מערכת ההפעלה</li>
      </ul>
      <h2>נגישות המקום</h2>
      <p>[טקסט זמני] פרטי הנגישות הפיזית של המקום יעודכנו כאן.</p>
      <h2>רכז/ת נגישות</h2>
      <p>[טקסט זמני] שם ודרכי התקשרות.</p>
      <p>[טקסט זמני] תאריך עדכון ההצהרה.</p>
    </LegalPage>
  );
}
