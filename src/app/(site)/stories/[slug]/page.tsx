import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Divider, StarList, StoryLabel } from "@/components/brand/Brand";
import { ArchIllustration } from "@/components/brand/Illustration";
import { MenuBlock } from "@/components/story/MenuBlock";
import { RegisterForm } from "@/components/story/RegisterForm";
import { SeatStatus, SeatTable } from "@/components/story/SeatTable";
import { StickyBookBar } from "@/components/story/StickyBookBar";
import { StoryHeading } from "@/components/story/StoryCard";
import { config, placeholders, whatsappLink } from "@/lib/config";
import { formatDateLong, formatPrice, formatTime, storyNumber } from "@/lib/format";
import { getPublicStory, getStoryForPreview } from "@/lib/stories";
import { currentAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicStory(slug);
  if (!data) return { title: "הערב לא נמצא", robots: { index: false } };
  const { story } = data;
  const title = `סיפור ${storyNumber(story.number)} · ${story.title}`;
  const description = `${formatDateLong(story.date)} · ${config.area} · ${story.capacity} אורחים בלבד. ${story.teaser ?? ""}`.trim();
  return {
    title,
    description,
    robots: story.visibility === "invite_only" ? { index: false, follow: false } : undefined,
    openGraph: { title: `${title} · PNIMA`, description, type: "website", locale: "he_IL" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function StoryPage({ params }: Props) {
  const { slug } = await params;
  let data = await getPublicStory(slug);
  // Owners can preview drafts on the real page (never indexed, form inactive).
  const preview = !data && !!(await currentAdmin());
  if (preview) data = await getStoryForPreview(slug);
  if (!data) notFound();
  const { story, seats, state } = data;

  const label = <StoryLabel number={story.number} category={story.category_label} />;
  const address = story.show_address && config.venueAddress ? config.venueAddress : null;
  const wa = whatsappLink(`היי, לגבי סיפור ${storyNumber(story.number)} · ${story.title}`);
  const paragraphs = story.description.split(/\n{2,}/).filter(Boolean);
  const bookable = !preview && (state === "open" || state === "full");

  return (
    <>
      {preview && (
        <p className="sticky top-0 z-40 bg-gold px-4 py-2 text-center text-[0.95rem] font-semibold text-bg" role="status">
          תצוגה מקדימה של טיוטה. רק בעלי הניהול רואים את העמוד הזה, וההרשמה בו לא פעילה.
        </p>
      )}
      {/* ── The invitation ── */}
      <section id="story-hero" className="frame mx-auto max-w-6xl px-6 pb-16 pt-8 sm:px-10 md:pb-24 md:pt-14">
        <div className="grid items-center gap-10 md:grid-cols-[1.15fr_0.85fr] md:gap-16">
          <div className="order-2 md:order-1">
            {label}
            <div className="mt-4">
              <StoryHeading guest={story.guest_name} title={story.title} level="h1" size="lg" />
            </div>
            {story.subtitle && <p className="mt-4 text-lg text-ink-muted">{story.subtitle}</p>}
            {story.teaser && (
              <blockquote className="mt-8 border-s border-gold/60 ps-5 font-display text-2xl leading-snug text-ink md:text-[1.75rem]">
                {story.teaser}
              </blockquote>
            )}
            <div className="mt-6 space-y-4 text-[1.05rem] text-ink/90">
              {paragraphs.map((p) => (
                <p key={p.slice(0, 40)}>{p}</p>
              ))}
            </div>
            {story.included.length > 0 && (
              <div className="mt-8">
                <h2 className="sr-only">מה כלול</h2>
                <StarList items={story.included} className="text-[1.05rem]" />
              </div>
            )}
          </div>
          <div className="fade-in-late order-1 md:order-2">
            <ArchIllustration
              name={story.illustration}
              image={story.image}
              position={story.image_position}
              alt={story.image_alt ?? story.guest_name ?? story.title}
              className="mx-auto aspect-[5/7] w-[62%] max-w-xs md:w-full"
            />
          </div>
        </div>

        {/* ── Facts ── */}
        <div className="mt-14 border-y border-line-soft py-8 md:mt-20">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4">
            <div>
              <dt className="story-label mb-1 text-[0.78rem]">מתי</dt>
              <dd className="text-[1.05rem]">{formatDateLong(story.date)}</dd>
            </div>
            <div>
              <dt className="story-label mb-1 text-[0.78rem]">שעות</dt>
              <dd className="text-[1.05rem]">
                קבלת פנים <span className="ltr tnum">{formatTime(story.doors_time)}</span>
                <br />
                תחילת הערב <span className="ltr tnum">{formatTime(story.start_time)}</span>
              </dd>
            </div>
            <div>
              <dt className="story-label mb-1 text-[0.78rem]">איפה</dt>
              <dd className="text-[1.05rem]">
                {address ?? config.area}
                {!address && <span className="block text-sm text-ink-muted">{placeholders.address}</span>}
              </dd>
            </div>
            <div>
              <dt className="story-label mb-1 text-[0.78rem]">מחיר</dt>
              <dd className="text-[1.05rem]">
                <span className="ltr tnum">{formatPrice(story.price_ils)}</span> לאורח
              </dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div className="md:max-w-md md:flex-1">
              <SeatTable capacity={seats.capacity} paid={seats.taken} />
              <SeatStatus free={seats.free} capacity={seats.capacity} state={state} className="mt-1 text-[0.95rem]" />
            </div>
            <div className="flex flex-wrap items-center gap-5">
              {bookable && (
                <a href="#register" className="btn btn-solid">
                  {state === "full" ? "לרשימת ההמתנה" : "להזמנת מקומות"}
                </a>
              )}
              {story.menu.length > 0 && (
                <a href="#menu" className="link">
                  לתפריט הערב
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── The menu ── */}
      <div className="mx-auto max-w-4xl px-3 sm:px-6">
        <MenuBlock sections={story.menu} subtitle={story.menu_subtitle} note={story.menu_note} storyLabel={label} images={story.menu_images} />
      </div>

      {/* ── Registration ── */}
      <section id="register" aria-labelledby="register-title" className="mx-auto max-w-3xl scroll-mt-6 px-5 pt-20 md:pt-28">
        <div className="text-center">
          <Divider />
          <h2 id="register-title" className="mt-5 text-4xl md:text-5xl">
            {state === "full" ? "רשימת ההמתנה" : "להזמנת מקומות"}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-ink-muted">
            {state === "full"
              ? "כל המקומות לערב הזה הוזמנו. השאירו פרטים, ואם יתפנה מקום נפנה אליכם לפי הסדר."
              : `${story.capacity} מקומות סביב שולחן אחד. ההרשמה מראש בלבד.`}
          </p>
        </div>
        <div className="mt-10 border border-line-soft bg-surface/40 p-5 sm:p-8">
          {bookable ? (
            <RegisterForm
              slug={story.slug}
              price={story.price_ils}
              maxParty={story.max_party_size}
              capacity={seats.capacity}
              taken={seats.taken}
              holdHours={story.hold_hours}
              full={state === "full"}
            />
          ) : (
            <div className="py-6 text-center">
              <p className="text-xl font-display">
                {preview ? "ההרשמה תיפתח כשהסיפור יפורסם." : state === "past" ? "הסיפור הזה כבר סופר." : "ההרשמה לערב הזה נסגרה."}
              </p>
              <p className="mt-3 text-ink-muted">
                {state === "closed" && wa ? (
                  <>
                    רוצים לבדוק אם נשאר מקום?{" "}
                    <a href={wa} className="link" target="_blank" rel="noopener noreferrer">
                      כתבו לנו בוואטסאפ
                    </a>
                  </>
                ) : (
                  <Link href="/stories" className="link">
                    לסיפורים הקרובים
                  </Link>
                )}
              </p>
            </div>
          )}
        </div>
      </section>

      {bookable && (
        <StickyBookBar
          slug={story.slug}
          price={formatPrice(story.price_ils)}
          label={state === "full" ? "הערב מלא" : seats.free <= 10 ? `נשארו ${seats.free} מקומות` : formatDateLong(story.date)}
          cta={state === "full" ? "לרשימת ההמתנה" : "להזמנה"}
        />
      )}
    </>
  );
}
