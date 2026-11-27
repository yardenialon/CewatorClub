import Link from "next/link";
import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { formatPhoneLocal } from "@/lib/phone";
import type { Subscriber } from "@/lib/types";

export const metadata = { title: "רשימת תפוצה" };

const FILTERS = [
  ["all", "הכול"],
  ["sunday", "ראשון"],
  ["thursday", "חמישי"],
  ["both", "שניהם"],
] as const;
const LABEL = { sunday: "ראשון", thursday: "חמישי", both: "שניהם" };

export default async function Subscribers({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const { interest = "all" } = await searchParams;
  const filter = ["sunday", "thursday", "both"].includes(interest) ? interest : null;
  const { rows } = await db.query<Subscriber>(
    `select * from subscribers where ($1::text is null or interest = $1 or (interest = 'both' and $1 <> 'both')) order by created_at desc`,
    [filter],
  );
  const marketable = rows.filter((r) => r.consent_marketing && !r.unsubscribed_at).length;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">רשימת תפוצה</h1>
        <a href={`/admin/export?type=subscribers${filter ? `&interest=${filter}` : ""}`} className="link text-sm">
          CSV
        </a>
      </div>
      <nav className="mt-6 flex gap-2" aria-label="סינון">
        {FILTERS.map(([k, l]) => (
          <Link
            key={k}
            href={k === "all" ? "/admin/subscribers" : `?interest=${k}`}
            aria-current={(filter ?? "all") === k ? "page" : undefined}
            className="border border-line px-3 py-1 text-sm aria-[current=page]:border-gold aria-[current=page]:bg-gold aria-[current=page]:text-bg"
          >
            {l}
          </Link>
        ))}
      </nav>
      <p className="mt-4 text-sm text-ink-muted">
        <span className="tnum">{rows.length}</span> ברשימה · <span className="tnum">{marketable}</span> אישרו קבלת עדכונים (רק להם מותר לשלוח
        הודעות שיווקיות)
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[640px] text-start text-sm">
          <thead className="text-ink-muted">
            <tr className="border-b border-line-soft">
              <th className="py-2 text-start font-normal">שם</th>
              <th className="py-2 text-start font-normal">טלפון</th>
              <th className="py-2 text-start font-normal">אימייל</th>
              <th className="py-2 text-start font-normal">עניין</th>
              <th className="py-2 text-start font-normal">עדכונים</th>
              <th className="py-2 text-start font-normal">נרשם</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-line-soft">
                <td className="py-2">{s.name}</td>
                <td className="ltr tnum py-2">{formatPhoneLocal(s.phone)}</td>
                <td className="ltr py-2">{s.email}</td>
                <td className="py-2">{LABEL[s.interest]}</td>
                <td className="py-2">{s.unsubscribed_at ? <span className="text-ink-muted">הוסר</span> : s.consent_marketing ? <span className="text-ok">כן</span> : "לא"}</td>
                <td className="py-2 text-ink-muted">{formatDateTime(s.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
