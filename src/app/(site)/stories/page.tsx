import type { Metadata } from "next";
import Link from "next/link";
import { Divider, StoryLabel } from "@/components/brand/Brand";
import { ArchIllustration } from "@/components/brand/Illustration";
import { StoryIndex } from "@/components/home/StoryIndex";
import { formatDateLong } from "@/lib/format";
import { listPastPublic, listUpcomingPublic } from "@/lib/stories";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "הסיפורים", description: "הערבים הקרובים של PNIMA, וארכיון הסיפורים שכבר סופרו." };

export default async function StoriesPage() {
  const [upcoming, past] = await Promise.all([listUpcomingPublic(), listPastPublic()]);
  return (
    <div className="mx-auto max-w-5xl px-5 pt-8">
      <header className="text-center">
        <p className="story-label">כל ערב, סיפור אחר</p>
        <h1 className="mt-2 text-5xl md:text-6xl">הסיפורים</h1>
        <Divider className="mt-5" />
      </header>

      <section aria-labelledby="upcoming-title" className="mt-14">
        <h2 id="upcoming-title" className="sr-only">
          הערבים הקרובים
        </h2>
        {upcoming.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-display text-2xl">הסיפור הבא מתבשל.</p>
            <p className="mt-2 text-ink-muted">המועדים החדשים יופיעו כאן.</p>
            <Link href="/#list" className="link mt-4 inline-block">
              לקבלת עדכון ראשון
            </Link>
          </div>
        ) : (
          <StoryIndex
            items={upcoming.map(({ story, seats, state }) => ({
              story: {
                id: story.id,
                slug: story.slug,
                number: story.number,
                title: story.title,
                guest_name: story.guest_name,
                category_label: story.category_label,
                date: story.date,
                price_ils: story.price_ils,
                included: story.included,
                image: story.image,
                image_position: story.image_position,
                image_alt: story.image_alt,
                illustration: story.illustration,
              },
              seats: { free: seats.free, capacity: seats.capacity },
              state,
            }))}
          />
        )}
      </section>

      {past.length > 0 && (
        <section aria-labelledby="archive-title" className="mt-24">
          <div className="text-center">
            <p className="story-label">ארכיון</p>
            <h2 id="archive-title" className="mt-2 text-4xl">
              סיפורים שסופרו
            </h2>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4">
            {past.map((s) => (
              <li key={s.id} className="text-center">
                <ArchIllustration name={s.illustration} image={s.image} position={s.image_position} alt={s.image_alt ?? ""} className="mx-auto h-40 w-28 opacity-80" />
                <StoryLabel number={s.number} category={s.category_label} className="mt-4 text-[0.75rem]" />
                <h3 className="mt-1 text-xl">
                  <Link href={`/stories/${s.slug}`} className="hover:text-gold-bright">
                    {s.title}
                  </Link>
                </h3>
                <p className="text-sm text-ink-muted">{formatDateLong(s.date)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
