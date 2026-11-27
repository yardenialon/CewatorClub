import { notFound } from "next/navigation";
import { getStoryById } from "@/lib/booking";
import { db } from "@/lib/db";
import { formatDateLong, formatTime, storyNumber } from "@/lib/format";
import { formatPhoneLocal } from "@/lib/phone";
import type { Registration } from "@/lib/types";
import { toggleArrivedAction } from "../../../../actions";
import { PrintButton } from "./PrintButton";

export const metadata = { title: "רשימת כניסה" };

export default async function DoorList({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const story = await getStoryById(db, id);
  if (!story) notFound();
  const { rows } = await db.query<Registration>(
    `select * from registrations where story_id = $1 and status = 'paid' order by name`,
    [id],
  );
  const guests = rows.reduce((n, r) => n + r.party_size, 0);
  const arrived = rows.filter((r) => r.arrived_at).reduce((n, r) => n + r.party_size, 0);
  const diet = rows.filter((r) => r.dietary_notes);

  return (
    <div className="print-plain">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="story-label">סיפור {storyNumber(story.number)} · רשימת כניסה</p>
          <h1 className="text-3xl">{story.title}</h1>
          <p className="text-ink-muted">
            {formatDateLong(story.date)} · דלתות <span className="ltr">{formatTime(story.doors_time)}</span>
          </p>
        </div>
        <div className="text-end">
          <p className="tnum text-2xl">
            {arrived} / {guests}
          </p>
          <p className="text-sm text-ink-muted">הגיעו / אורחים</p>
          <PrintButton />
        </div>
      </div>

      <ul className="mt-6 divide-y divide-line-soft border-y border-line-soft">
        {rows.map((r) => (
          <li key={r.id} className={`flex items-center gap-4 py-3 ${r.arrived_at ? "opacity-55" : ""}`}>
            <form action={toggleArrivedAction}>
              <input type="hidden" name="id" value={r.id} />
              <button
                aria-label={r.arrived_at ? `${r.name}: בטל סימון הגעה` : `${r.name}: סמן הגעה`}
                aria-pressed={!!r.arrived_at}
                className="flex h-11 w-11 items-center justify-center border border-gold text-xl text-gold"
              >
                {r.arrived_at ? "✓" : ""}
              </button>
            </form>
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold">
                {r.name} <span className="tnum">× {r.party_size}</span>
              </p>
              <p className="text-sm text-ink-muted">
                <span className="ltr tnum">{formatPhoneLocal(r.phone)}</span> · <span className="ltr">{r.reference}</span>
              </p>
              {r.dietary_notes && <p className="text-sm text-gold">{r.dietary_notes}</p>}
            </div>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="mt-6 text-ink-muted">אין עדיין הרשמות ששולמו.</p>}

      {diet.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl">למטבח: העדפות תזונה</h2>
          <ul className="mt-2 list-disc ps-6">
            {diet.map((r) => (
              <li key={r.id}>
                {r.name} ({r.party_size}): {r.dietary_notes}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
