import type { Metadata } from "next";
import { LegalPage } from "@/components/site/LegalPage";

export const metadata: Metadata = { title: "תנאי שימוש" };

export default function TermsPage() {
  return (
    <LegalPage title="תנאי שימוש">
      <p>[טקסט זמני] כאן יופיעו תנאי השימוש ותנאי ההזמנה.</p>
      <h2>הרשמה ותשלום</h2>
      <p>[טקסט זמני] ההרשמה שומרת מקומות לזמן מוגבל. המקומות מאושרים לאחר קבלת התשלום.</p>
      <h2>ביטולים והחזרים</h2>
      <p>[טקסט זמני] מדיניות הביטול תיקבע ותפורסם על ידי הבעלים.</p>
      <h2>שינויים בערב</h2>
      <p>[טקסט זמני] התפריט ותוכן הערב עשויים להשתנות.</p>
    </LegalPage>
  );
}
