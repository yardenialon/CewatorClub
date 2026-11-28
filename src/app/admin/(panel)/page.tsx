import Link from "next/link";
import { StoryLabel } from "@/components/brand/Brand";
import { Flash, VisibilityBadge } from "@/components/admin/Admin";
import { SeatTable } from "@/components/story/SeatTable";
import { getSeats, STORY_SELECT, storyState } from "@/lib/booking";
import { db } from "@/lib/db";
import { formatDateLong } from "@/lib/format";
import { sweepExpiredHolds } from "@/lib/stories";
import type { Story } from "@/lib/types";

export const metadata = { title: "סיפורים" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const flash = await searchParams;
  const now = new Date();
  await sweepExpiredHolds(now);
  const { rows: stories } = await db.query<Story>(`select ${STORY_SELECT} from stories s order by s.date asc`);
  const items = await Promise.all(
    stories.map(async (story) => {
      const seats = await getSeats(db, story, now);
      return { story, seats, state: storyState(story, seats, now) };
    }),
  );
  const upcoming = items.filter((i) => i.state !== "past");
  const past = items.filter((i) => i.state === "past").reverse();
  const { rows: inq } = await db.query<{ n: number }>(`select count(*) as n from inquiries where status = 'new'`);

  return (
    <>
      <Flash {...flash} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">סיפורים</h1>
        <Link href="/admin/stories/new" className="btn btn-solid min-h-11">
          סיפור חדש
        </Link>
      </div>
      {inq[0].n > 0 && (
        <Link href="/admin/inquiries" className="mt-6 block border border-gold/50 bg-surface/50 px-4 py-3 text-gold-bright hover:border-gold">
          <span className="tnum">{inq[0].n}</span> פניות חדשות לאירוע פרטי ←
        </Link>
      )}

      <ul className="mt-8 grid gap-4 md:grid-cols-2">
        {upcoming.map(({ story, seats }) => (
          <li key={story.id}>
            <Link
              href={`/admin/stories/${story.id}`}
              className="block border border-line-soft bg-surface/40 p-5 transition-colors hover:border-gold/60"
            >
              <div className="flex items-start justify-between gap-3">
                <StoryLabel number={story.number} category={story.category_label} className="text-[0.75rem]" />
                <VisibilityBadge v={story.visibility} />
              </div>
              <h2 className="mt-2 text-2xl">{story.title}</h2>
              <p className="text-sm text-ink-muted">{formatDateLong(story.date)}</p>
              <SeatTable capacity={seats.capacity} paid={seats.paid} held={seats.held} detailed className="mt-4" />
              <p className="tnum mt-2 flex flex-wrap gap-x-4 text-sm">
                <span className="text-ok">שולם {seats.paid}</span>
                <span className="text-gold-bright">מוחזק {seats.held}</span>
                <span>פנוי {seats.free}</span>
                {seats.waiting > 0 && <span className="text-gold">ממתינים {seats.waiting}</span>}
              </p>
              {seats.free > 0 && seats.waiting > 0 && (
                <p className="mt-3 border-s-2 border-gold-bright ps-3 text-sm text-gold-bright">
                  יש מקומות פנויים ו-{seats.waiting} ממתינים ברשימה
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>

      {past.length > 0 && (
        <>
          <h2 className="mt-14 text-2xl text-ink-muted">ערבים שעברו</h2>
          <ul className="mt-4 divide-y divide-line-soft border-y border-line-soft">
            {past.map(({ story, seats }) => (
              <li key={story.id}>
                <Link href={`/admin/stories/${story.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:text-gold-bright">
                  <span>
                    {story.number} · {story.title}
                  </span>
                  <span className="tnum text-sm text-ink-muted">
                    {formatDateLong(story.date)} · {seats.paid} אורחים
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
