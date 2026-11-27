import Link from "next/link";
import { ArchOutline, Divider, Star } from "@/components/brand/Brand";
import { SubscribeForm } from "@/components/forms/SubscribeForm";
import { Faq } from "@/components/site/Faq";
import { FeatureStoryCard, StoryRow } from "@/components/story/StoryCard";
import { config } from "@/lib/config";
import { formatDateShort, storyNumber, weekdayName } from "@/lib/format";
import { listUpcomingPublic } from "@/lib/stories";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const upcoming = await listUpcomingPublic();
  const next = upcoming[0];

  return (
    <>
      {/* ── Hero: the doorway ── */}
      <section className="frame relative -mt-2 flex min-h-[86svh] flex-col items-center justify-center overflow-hidden px-6 pb-16 pt-6 text-center">
        <div className="vignette pointer-events-none absolute inset-0" />
        <div className="fade-in relative">
          <Doorway
            href={next ? `/stories/${next.story.slug}` : "#list"}
            label={next ? `לסיפור הבא: סיפור ${storyNumber(next.story.number)}, ${next.story.title}` : "הסיפור הבא מתבשל"}
          >
            {next ? (
              <>
                <span className="story-label text-[0.72rem]">הסיפור הבא</span>
                <span className="ltr tnum font-wordmark text-[4.5rem] leading-none text-ink">{storyNumber(next.story.number)}</span>
                <span className="mt-1 text-sm text-ink-muted">
                  {weekdayName(next.story.date)} · <span className="ltr tnum">{formatDateShort(next.story.date)}</span>
                </span>
              </>
            ) : (
              <>
                <Star className="h-4 w-4" />
                <span className="mt-2 text-sm text-ink-muted">הסיפור הבא מתבשל</span>
              </>
            )}
          </Doorway>
        </div>
        <div className="fade-in-late relative mt-8 flex flex-col items-center">
          <h1 className="sr-only">PNIMA · כל ערב, סיפור אחר</h1>
          <p className="wordmark ltr text-4xl text-ink sm:text-5xl" aria-hidden="true">
            PNIMA
          </p>
          <p className="mt-3 flex items-center gap-3 text-lg text-gold" aria-hidden="true">
            <Star className="h-2.5 w-2.5" /> כל ערב, סיפור אחר <Star className="h-2.5 w-2.5" />
          </p>
          <p className="mt-6 max-w-md text-[1.1rem] text-ink/90">
            ערבים אינטימיים ב{config.area}. <span className="tnum">45</span> אורחים, שולחן אחד ארוך של אוכל טוב, וסיפור אחר בכל פעם.
          </p>
          <a href="#upcoming" className="btn mt-8">
            לסיפורים הקרובים
          </a>
        </div>
      </section>

      {/* ── Upcoming stories ── */}
      <section id="upcoming" aria-labelledby="upcoming-title" className="mx-auto max-w-5xl scroll-mt-6 px-5 pt-20 md:pt-28">
        <SectionTitle id="upcoming-title" eyebrow="הערבים הקרובים" title="הסיפורים הבאים" />
        {upcoming.length === 0 ? (
          <div className="mx-auto mt-10 max-w-md text-center">
            <p className="font-display text-2xl">הסיפור הבא מתבשל.</p>
            <p className="mt-2 text-ink-muted">המועדים החדשים יופיעו כאן. רוצים לשמוע ראשונים?</p>
            <a href="#list" className="link mt-4 inline-block">
              להצטרפות לרשימה
            </a>
          </div>
        ) : (
          <div className="mt-12 grid items-start gap-12 md:grid-cols-[1fr_1fr] md:gap-16">
            <FeatureStoryCard item={upcoming[0]} />
            {upcoming.length > 1 && (
              <div className="md:pt-10">
                <h3 className="story-label mb-2">ובהמשך</h3>
                {upcoming.slice(1, 5).map((item) => (
                  <StoryRow key={item.story.id} item={item} />
                ))}
                <Link href="/stories" className="link mt-6 inline-block">
                  לכל הסיפורים
                </Link>
              </div>
            )}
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
              <p className="story-label">ימי חמישי</p>
              <h2 id="thursday-title" className="mt-2 text-4xl md:text-5xl">
                חמישי שלכם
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

/** The signature element: a lit doorway you step into. */
function Doorway({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a href={href} aria-label={label} className="group relative block h-[19rem] w-[13.5rem] sm:h-[22rem] sm:w-[15.5rem]">
      {/* light spilling out onto the floor */}
      <div className="glow glow-breathe -bottom-10 left-1/2 h-24 w-[150%] -translate-x-1/2 opacity-80" />
      <div className="arch absolute inset-0 border border-gold/80 bg-[radial-gradient(120%_85%_at_50%_105%,color-mix(in_srgb,var(--gold)_30%,transparent)_0%,color-mix(in_srgb,var(--gold)_8%,transparent)_45%,transparent_80%),linear-gradient(to_bottom,var(--wine),var(--bg-deep))] transition-[border-color,box-shadow] duration-700 group-hover:border-gold-bright group-hover:shadow-[0_0_60px_-10px_var(--gold)]" />
      <div className="arch absolute inset-[9px] border border-gold/30" />
      <span className="absolute inset-0 flex flex-col items-center justify-end gap-1 pb-12">{children}</span>
    </a>
  );
}
