import Link from "next/link";
import { ArchOutline, Divider } from "@/components/brand/Brand";
import { SubscribeForm } from "@/components/forms/SubscribeForm";
import { Faq } from "@/components/site/Faq";
import { DoorHero } from "@/components/home/DoorHero";
import { EveningGallery } from "@/components/home/EveningGallery";
import { currentAdmin } from "@/lib/admin-auth";
import { StoryIndex, type IndexItem } from "@/components/home/StoryIndex";
import { config } from "@/lib/config";
import { storyNumber } from "@/lib/format";
import { getStoryForPreview, listUpcomingPublic } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ preview?: string }> }) {
  const upcoming = await listUpcomingPublic();
  // Owners can preview any story (drafts included) behind the door: /?preview=<slug>
  const { preview } = await searchParams;
  const previewStory = preview && /^[a-z0-9-]+$/.test(preview) && (await currentAdmin()) ? await getStoryForPreview(preview) : null;
  const next = previewStory ?? upcoming[0];

  return (
    <>
      <DoorHero featured={next} preview={!!previewStory && previewStory.story.visibility !== "public"} />
      <EveningGallery story={next?.story} />

      {/* ── Upcoming stories ── */}
      <section id="upcoming" aria-labelledby="upcoming-title" className="mx-auto max-w-5xl scroll-mt-6 px-5 pt-20 md:pt-28">
        <SectionTitle id="upcoming-title" eyebrow="הערבים הקרובים" title="בחרו ערב" />
        {upcoming.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md text-center">
            <p className="font-display text-2xl">הסיפור הבא מתבשל.</p>
            <p className="mt-2 text-ink-muted">המועדים החדשים יופיעו כאן. רוצים לשמוע ראשונים?</p>
            <a href="#list" className="link mt-4 inline-block">
              להצטרפות לרשימה
            </a>
          </div>
        ) : (
          <div className="mt-12">
            <StoryIndex items={upcoming.map(toIndexItem)} />
          </div>
        )}
      </section>

      {/* ── How it works ── */}
      <section id="about" aria-labelledby="about-title" className="mx-auto max-w-5xl scroll-mt-6 px-5 pt-24 md:pt-32">
        <SectionTitle id="about-title" eyebrow="על פנימה" title="איך זה עובד" />
        <p className="mx-auto mt-5 max-w-xl text-center text-[1.05rem] text-ink-muted">
          הייחוד הוא הקרבה: שומעים את הגיטרה ממרחק כמה צעדים, שואלים שאלה וממשיכים את השיחה אחרי המופע. אוכל למרכז השולחן, ואורחים שאפשר
          להכיר.
        </p>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {[
            ["בוחרים סיפור", "כל ערב נבנה סביב אורח אחר, נושא אחר ותפריט שמתאים לו."],
            ["נרשמים ומשלמים מראש", "שומרים מקומות באתר, ומשלימים תשלום כדי לאשר אותם."],
            ["מגיעים ב-19:30", "קבלת פנים ומשקה, ואז מתיישבים לשולחן ומתחיל הסיפור."],
          ].map(([title, text], i) => (
            <li key={title} className="relative flex flex-col items-center text-center">
              <div className="relative flex h-24 w-16 items-end justify-center">
                <ArchOutline className="absolute inset-0 h-full w-full" glow={i === 2} />
                <span className="ltr tnum relative mb-3 font-wordmark text-2xl text-gold">{storyNumber(i + 1)}</span>
              </div>
              <h3 className="mt-5 text-2xl">{title}</h3>
              <p className="mt-2 max-w-[16rem] text-ink-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Thursdays ── */}
      <section aria-labelledby="thursday-title" className="mx-auto max-w-5xl px-5 pt-24 md:pt-32">
        <div className="frame relative overflow-hidden bg-gradient-to-l from-wine/60 via-surface/40 to-bg-deep px-7 py-14 sm:px-14">
          <div className="glow -start-20 top-1/2 h-72 w-72 -translate-y-1/2 opacity-60" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <p className="story-label">חמישי שלכם · אירוע פרטי</p>
              <h2 id="thursday-title" className="mt-2 text-4xl md:text-5xl">
                הפעם, אתם בוחרים את האורחים.
              </h2>
              <p className="mt-4 max-w-md text-[1.1rem] text-ink/90">
                המקום שלכם לערב אחד. עד <span className="tnum">45</span> אורחים, בימי חמישי.
              </p>
              <Link href="/private-events" className="btn mt-8">
                לתכנון אירוע פרטי
              </Link>
            </div>
            <ArchOutline className="hidden h-52 w-36 md:block" glow />
          </div>
        </div>
      </section>

      {/* ── Join the list ── */}
      <section id="list" aria-labelledby="list-title" className="mx-auto max-w-3xl scroll-mt-6 px-5 pt-24 md:pt-32">
        <SectionTitle id="list-title" eyebrow="רשימת התפוצה" title="תשמעו ראשונים" />
        <p className="mx-auto mt-4 max-w-md text-center text-ink-muted">
          הערבים מתמלאים מהר. השאירו פרטים ונעדכן כשנפתחת הרשמה לסיפור חדש.
        </p>
        <div className="mt-10 border border-line-soft bg-surface/40 p-5 sm:p-8">
          <SubscribeForm whatsappGroupUrl={config.whatsappGroupUrl || null} />
        </div>
      </section>

      {/* ── FAQ ── */}
      <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-5 pt-24 md:pt-32">
        <SectionTitle id="faq-title" eyebrow="לפני שמגיעים" title="שאלות נפוצות" />
        <div className="mt-10">
          <Faq />
        </div>
      </section>
    </>
  );
}

function SectionTitle({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <p className="story-label">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-4xl md:text-5xl">
        {title}
      </h2>
      <Divider className="mt-5" />
    </div>
  );
}

function toIndexItem({ story, seats, state }: Awaited<ReturnType<typeof listUpcomingPublic>>[number]): IndexItem {
  const { id, slug, number, title, guest_name, category_label, date, price_ils, included, image, image_position, image_alt, illustration } = story;
  return {
    story: { id, slug, number, title, guest_name, category_label, date, price_ils, included, image, image_position, image_alt, illustration },
    seats: { free: seats.free, capacity: seats.capacity },
    state,
  };
}
