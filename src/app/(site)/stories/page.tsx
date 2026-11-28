import type { Metadata } from "next";
import Link from "next/link";
import { Divider, StoryLabel } from "@/components/brand/Brand";
import { ArchIllustration } from "@/components/brand/Illustration";
import { FeatureStoryCard, StoryRow } from "@/components/story/StoryCard";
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
          <div className="grid items-start gap-12 md:grid-cols-2 md:gap-16">
            <FeatureStoryCard item={upcoming[0]} />
            <div className="md:pt-10">
              {upcoming.slice(1).map((item) => (
                <StoryRow key={item.story.id} item={item} />
              ))}
            </div>
          </div>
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
                <ArchIllustration name={s.illustration} image={s.image} className="mx-auto h-40 w-28 opacity-80" />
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
