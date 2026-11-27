import { Star } from "@/components/brand/Brand";

/** FAQ content is TBD by the owners. Each item is a native <details>: keyboard and screen-reader friendly. */
export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "[שאלה לדוגמה] איפה חונים?",
    a: "[טקסט זמני] פרטי החניה יופיעו כאן ובמייל האישור, אחרי שיאושרו על ידי הצוות.",
  },
  {
    q: "[שאלה לדוגמה] אפשר לבקש התאמה לרגישויות במזון?",
    a: "[טקסט זמני] בטופס ההרשמה יש מקום לכתוב העדפות ורגישויות. המדיניות המלאה תתעדכן כאן.",
  },
  {
    q: "[שאלה לדוגמה] מה קורה אם צריך לבטל?",
    a: "[טקסט זמני] מדיניות הביטול תפורסם כאן לאחר אישור הבעלים.",
  },
];

export function Faq() {
  return (
    <div className="divide-y divide-line-soft border-y border-line-soft">
      {FAQ_ITEMS.map((item) => (
        <details key={item.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <span className="transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
              <Star className="h-3 w-3" />
            </span>
          </summary>
          <p className="pt-3 text-ink-muted">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
