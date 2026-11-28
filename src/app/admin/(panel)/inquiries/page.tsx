import { MiniButton } from "@/components/admin/Admin";
import { whatsappLink } from "@/lib/config";
import { db } from "@/lib/db";
import { formatDateLong, formatDateTime } from "@/lib/format";
import { formatPhoneLocal, phoneDigits } from "@/lib/phone";
import type { Inquiry } from "@/lib/types";
import { updateInquiryAction } from "../../actions";

export const metadata = { title: "פניות לאירוע פרטי" };

const TYPES = { birthday: "יום הולדת", company: "ערב חברה", launch: "השקה", other: "אחר" };
const STATUS = { new: "חדשה", in_progress: "בטיפול", booked: "נסגר", declined: "לא התקדם" };

export default async function Inquiries() {
  const { rows } = await db.query<Inquiry>(
    `select * from inquiries order by case status when 'new' then 0 when 'in_progress' then 1 else 2 end, created_at desc`,
  );
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">פניות לחמישי פרטי</h1>
        <a href="/admin/export?type=inquiries" className="link text-sm">
          CSV
        </a>
      </div>
      {rows.length === 0 && <p className="mt-6 text-ink-muted">עוד אין פניות.</p>}
      <ul className="mt-6 flex flex-col gap-4">
        {rows.map((q) => {
          const wa = whatsappLink(`היי ${q.name}, כאן PNIMA לגבי האירוע הפרטי`, phoneDigits(q.phone));
          return (
            <li key={q.id} className={`border bg-surface/40 p-5 ${q.status === "new" ? "border-gold/60" : "border-line-soft"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-2xl">
                  {q.name} <span className="text-base text-ink-muted">· {TYPES[q.event_type]} · <span className="tnum">{q.guests}</span> אורחים</span>
                </h2>
                <span className="text-sm text-ink-muted">{formatDateTime(q.created_at)}</span>
              </div>
              <p className="mt-1 text-sm text-ink-muted">
                <span className="ltr tnum">{formatPhoneLocal(q.phone)}</span> · <span className="ltr">{q.email}</span> ·{" "}
                {q.preferred_date ? formatDateLong(q.preferred_date) : "תאריך גמיש"}
              </p>
              {q.message && <p className="mt-3 whitespace-pre-line">{q.message}</p>}
              <form action={updateInquiryAction} className="mt-4 flex flex-wrap items-end gap-3">
                <input type="hidden" name="id" value={q.id} />
                <label className="flex flex-col gap-1 text-sm">
                  סטטוס
                  <select name="status" defaultValue={q.status} className="field-input min-h-10 py-1">
                    {Object.entries(STATUS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex min-w-60 flex-1 flex-col gap-1 text-sm">
                  הערות פנימיות
                  <input name="admin_note" defaultValue={q.admin_note ?? ""} className="field-input min-h-10 py-1" />
                </label>
                <MiniButton tone="gold">שמירה</MiniButton>
                {wa && (
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center border border-line px-3 text-sm hover:border-gold">
                    וואטסאפ
                  </a>
                )}
              </form>
            </li>
          );
        })}
      </ul>
    </>
  );
}
