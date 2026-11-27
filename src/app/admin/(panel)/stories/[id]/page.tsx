import Link from "next/link";
import { notFound } from "next/navigation";
import { StoryLabel } from "@/components/brand/Brand";
import { Flash, MiniButton, Stat, StatusText, VisibilityBadge } from "@/components/admin/Admin";
import { SeatTable } from "@/components/story/SeatTable";
import { getSeats, getStoryById, storyState } from "@/lib/booking";
import { whatsappLink } from "@/lib/config";
import { db } from "@/lib/db";
import { formatDateLong, formatDateTime, formatPrice, storyNumber } from "@/lib/format";
import { formatPhoneLocal, phoneDigits } from "@/lib/phone";
import { sweepExpiredHolds } from "@/lib/stories";
import type { Registration, WaitlistEntry } from "@/lib/types";
import {
  cancelAction,
  duplicateStoryAction,
  extendHoldAction,
  manualRegistrationAction,
  markPaidAction,
  offerSeatAction,
  removeWaitlistAction,
  setVisibilityAction,
} from "../../../actions";

export const metadata = { title: "ניהול ערב" };

export default async function StoryDashboard({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; err?: string; show?: string }>;
}) {
  const { id } = await params;
  const { ok, err, show } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const now = new Date();
  await sweepExpiredHolds(now, id);
  const story = await getStoryById(db, id);
  if (!story) notFound();
  const seats = await getSeats(db, story, now);
  const state = storyState(story, seats, now);
  const showAll = show === "all";
  const { rows: regs } = await db.query<Registration>(
    `select * from registrations where story_id = $1 ${showAll ? "" : "and status in ('held','paid')"}
      order by case status when 'held' then 0 when 'paid' then 1 else 2 end, created_at`,
    [id],
  );
  const { rows: waitlist } = await db.query<WaitlistEntry>(
    `select * from waitlist_entries where story_id = $1 and status in ('waiting','offered') order by created_at`,
    [id],
  );
  const waiting = waitlist.filter((w) => w.status === "waiting");
  const firstFit = waiting.find((w) => w.party_size <= seats.free);

  return (
    <>
      <Flash ok={ok} err={err} />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <StoryLabel number={story.number} category={story.category_label} />
          <h1 className="mt-1 text-4xl">{story.title}</h1>
          <p className="mt-1 text-ink-muted">
            {formatDateLong(story.date)} · <span className="ltr tnum">{formatPrice(story.price_ils)}</span> · <VisibilityBadge v={story.visibility} />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/stories/${id}/edit`} className="btn min-h-10 px-5 text-sm">
            עריכה
          </Link>
          <Link href={`/admin/stories/${id}/door`} className="btn min-h-10 px-5 text-sm">
            רשימת כניסה
          </Link>
          <a href={`/admin/export?type=registrations&story=${id}`} className="btn min-h-10 px-5 text-sm">
            CSV
          </a>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
        <span className="text-ink-muted">פרסום:</span>
        {(["draft", "invite_only", "public"] as const).map((v) => (
          <form key={v} action={setVisibilityAction}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="visibility" value={v} />
            <MiniButton tone={story.visibility === v ? "gold" : "default"} disabled={story.visibility === v}>
              {{ draft: "טיוטה", invite_only: "בקישור בלבד", public: "ציבורי" }[v]}
            </MiniButton>
          </form>
        ))}
        {story.visibility !== "draft" && (
          <Link href={`/stories/${story.slug}`} target="_blank" className="link ms-2">
            עמוד הערב ↗
          </Link>
        )}
        <form action={duplicateStoryAction}>
          <input type="hidden" name="id" value={id} />
          <MiniButton>שכפול לסיפור חדש</MiniButton>
        </form>
      </div>

      {/* Seats */}
      <section className="mt-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="שולם" value={seats.paid} tone="ok" />
          <Stat label="מוחזק" value={seats.held} tone="gold" />
          <Stat label="פנוי" value={seats.free} />
          <Stat label="ממתינים" value={waiting.length} tone="muted" />
        </div>
        <SeatTable capacity={seats.capacity} paid={seats.paid} held={seats.held} detailed className="mt-5" />
        <p className="mt-1 text-xs text-ink-muted">מלא = שולם · מקווקו = מוחזק · ריק = פנוי. סטטוס: {{ open: "פתוח להרשמה", full: "מלא", closed: "ההרשמה נסגרה", past: "עבר" }[state]}</p>
        {seats.free > 0 && waiting.length > 0 && (
          <p className="mt-4 border border-gold/50 bg-surface/50 px-4 py-3 text-gold-bright" role="status">
            יש <span className="tnum">{seats.free}</span> מקומות פנויים ו-<span className="tnum">{waiting.length}</span> ממתינים ברשימה.
            {firstFit ? ` הראשון שמתאים: ${firstFit.name} (${firstFit.party_size}).` : " אף קבוצה ממתינה לא נכנסת כרגע במלואה."}
          </p>
        )}
      </section>

      {/* Registrations */}
      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-3xl">הרשמות</h2>
          <Link href={`?show=${showAll ? "active" : "all"}`} className="link text-sm">
            {showAll ? "פעילות בלבד" : "כולל מבוטלות ושפגו"}
          </Link>
        </div>
        {regs.length === 0 ? (
          <p className="mt-4 text-ink-muted">עוד אין הרשמות.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line-soft border-y border-line-soft">
            {regs.map((r) => {
              const wa = whatsappLink(`היי ${r.name}, כאן PNIMA לגבי סיפור ${storyNumber(story.number)} (${r.reference})`, phoneDigits(r.phone));
              return (
                <li key={r.id} className="grid gap-3 py-4 md:grid-cols-[1.4fr_1fr_auto] md:items-center">
                  <div>
                    <p className="text-lg font-semibold">
                      {r.name} <span className="tnum text-ink-muted">· {r.party_size}</span>
                    </p>
                    <p className="text-sm text-ink-muted">
                      <span className="ltr tnum">{formatPhoneLocal(r.phone)}</span>
                      {r.email && (
                        <>
                          {" · "}
                          <span className="ltr">{r.email}</span>
                        </>
                      )}
                    </p>
                    {r.dietary_notes && <p className="text-sm text-gold">תזונה: {r.dietary_notes}</p>}
                    {r.admin_note && <p className="text-sm text-ink-muted">הערה: {r.admin_note}</p>}
                  </div>
                  <div className="text-sm">
                    <StatusText s={r.status} /> <span className="ltr tnum text-ink-muted">{r.reference}</span>
                    {r.status === "held" && r.hold_expires_at && <p className="text-ink-muted">עד {formatDateTime(r.hold_expires_at)}</p>}
                    {r.source !== "web" && <p className="text-ink-muted">{r.source === "admin" ? "נוסף ידנית" : "מרשימת ההמתנה"}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(r.status === "held" || r.status === "expired") && (
                      <form action={markPaidAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <MiniButton tone="gold">סימון שולם</MiniButton>
                      </form>
                    )}
                    {(r.status === "held" || r.status === "expired") && (
                      <form action={extendHoldAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <input type="hidden" name="hours" value="24" />
                        <MiniButton>+24 שעות</MiniButton>
                      </form>
                    )}
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center border border-line px-3 text-sm hover:border-gold">
                        וואטסאפ
                      </a>
                    )}
                    {(r.status === "held" || r.status === "paid") && (
                      <form action={cancelAction}>
                        <input type="hidden" name="id" value={r.id} />
                        <MiniButton tone="danger">ביטול</MiniButton>
                      </form>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <details className="mt-6 border border-line-soft bg-surface/30 p-4" open={regs.length === 0 ? undefined : undefined}>
          <summary className="cursor-pointer font-semibold text-gold">הוספת הרשמה ידנית (טלפונית)</summary>
          <form action={manualRegistrationAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="storyId" value={id} />
            <label className="flex flex-col gap-1 text-sm">
              שם
              <input name="name" required className="field-input" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              טלפון
              <input name="phone" required dir="ltr" inputMode="tel" className="field-input text-end" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              אימייל (לא חובה)
              <input name="email" type="email" dir="ltr" className="field-input text-end" />
            </label>
            <label className="flex flex-col gap-1 text-sm">
              מספר אורחים
              <input name="partySize" type="number" min={1} max={12} defaultValue={2} required className="field-input" />
            </label>
            <label className="flex flex-col gap-1 text-sm sm:col-span-2">
              הערות תזונה
              <input name="dietaryNotes" className="field-input" />
            </label>
            <label className="flex items-center gap-3 text-sm">
              <input type="checkbox" name="paid" className="check" /> כבר שולם
            </label>
            <div className="sm:text-end">
              <MiniButton tone="gold" type="submit">
                הוספה
              </MiniButton>
            </div>
          </form>
        </details>
      </section>

      {/* Waitlist */}
      <section className="mt-12">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-3xl">רשימת המתנה</h2>
          <a href={`/admin/export?type=waitlist&story=${id}`} className="link text-sm">
            CSV
          </a>
        </div>
        {waitlist.length === 0 ? (
          <p className="mt-4 text-ink-muted">אין ממתינים.</p>
        ) : (
          <ol className="mt-4 divide-y divide-line-soft border-y border-line-soft">
            {waitlist.map((w, i) => {
              const fits = w.party_size <= seats.free;
              return (
                <li key={w.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div>
                    <p className="font-semibold">
                      <span className="tnum text-ink-muted">{i + 1}.</span> {w.name} <span className="tnum text-ink-muted">· {w.party_size}</span>
                    </p>
                    <p className="text-sm text-ink-muted">
                      <span className="ltr tnum">{formatPhoneLocal(w.phone)}</span> · נרשם {formatDateTime(w.created_at)}
                    </p>
                    {w.status === "waiting" && !fits && seats.free > 0 && (
                      <p className="text-sm text-gold">הקבוצה גדולה מהמקומות הפנויים ({seats.free}). אפשר לדלג לבא בתור.</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {w.status === "offered" ? (
                      <StatusText s="offered" />
                    ) : (
                      <form action={offerSeatAction}>
                        <input type="hidden" name="id" value={w.id} />
                        <input type="hidden" name="storyId" value={id} />
                        <MiniButton tone="gold" disabled={!fits}>
                          הצעת מקום
                        </MiniButton>
                      </form>
                    )}
                    <form action={removeWaitlistAction}>
                      <input type="hidden" name="id" value={w.id} />
                      <input type="hidden" name="storyId" value={id} />
                      <MiniButton tone="danger">הסרה</MiniButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
