import { db } from "@/lib/db";
import { formatDateTime } from "@/lib/format";
import { config } from "@/lib/config";

export const metadata = { title: "מיילים" };

export default async function Outbox({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  const { rows } = await db.query<{ id: string; to_address: string; subject: string; template: string; status: string; error: string | null; created_at: Date }>(
    `select id, to_address, subject, template, status, error, created_at from email_log order by created_at desc limit 100`,
  );
  const selected = id && /^[0-9a-f-]{36}$/.test(id) ? (await db.query<{ html: string; subject: string }>(`select html, subject from email_log where id = $1`, [id])).rows[0] : null;
  return (
    <>
      <h1 className="text-4xl">מיילים שנשלחו</h1>
      {!config.resendApiKey && (
        <p className="mt-3 border border-gold/50 px-4 py-2 text-sm text-gold-bright">
          אין ספק מיילים מוגדר (RESEND_API_KEY). מיילים נשמרים כאן בלבד ולא יוצאים.
        </p>
      )}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <ul className="divide-y divide-line-soft border-y border-line-soft text-sm">
          {rows.map((r) => (
            <li key={r.id}>
              <a href={`?id=${r.id}`} className={`block py-3 hover:text-gold-bright ${r.id === id ? "text-gold-bright" : ""}`}>
                <span className="block font-semibold">{r.subject}</span>
                <span className="text-ink-muted">
                  <span className="ltr">{r.to_address}</span> · {formatDateTime(r.created_at)} ·{" "}
                  {r.status === "failed" ? <span className="text-err">נכשל</span> : r.status === "sent" ? "נשלח" : "נשמר"}
                </span>
              </a>
            </li>
          ))}
          {rows.length === 0 && <li className="py-3 text-ink-muted">עוד לא נשלחו מיילים.</li>}
        </ul>
        {selected && (
          <iframe title={selected.subject} srcDoc={selected.html} sandbox="" className="h-[80vh] w-full border border-line-soft bg-bg-deep" />
        )}
      </div>
    </>
  );
}
