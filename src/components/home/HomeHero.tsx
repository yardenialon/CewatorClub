import Link from "next/link";
import { Logo, StoryLabel } from "@/components/brand/Brand";
import { IllustrationFill } from "@/components/brand/Illustration";
import { ThresholdFrame } from "@/components/motion/ThresholdFrame";
import { SeatStatus } from "@/components/story/SeatTable";
import { formatDateLong, formatPrice, formatTime } from "@/lib/format";
import type { StoryWithSeats } from "@/lib/stories";

/**
 * Beats 1 + 2: the invitation and the threshold.
 * Desktop: right-aligned text in normal flow, the framed portrait sticky on the left.
 * Mobile: logo, live line, the face in its arch, then the name.
 *
 * To feature a different story, publish it: the hero always shows the soonest
 * public story. The animation reads only the image and its focal point.
 */
export function HomeHero({ featured }: { featured: StoryWithSeats | undefined }) {
  const story = featured?.story;
  const guest = story?.guest_name && !story.guest_name.startsWith("[") ? story.guest_name : null;

  const media = story?.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={story.image}
      alt={story.image_alt ?? (guest ? guest : story.title)}
      fetchPriority="high"
      decoding="async"
      style={{ objectPosition: story.image_position }}
    />
  ) : (
    <IllustrationFill name={story?.illustration ?? "door"} />
  );

  return (
    <section data-home-hero aria-labelledby="hero-title" className="relative">
      <div className="mx-auto max-w-6xl px-5 md:px-10">
        <div className="fade-in flex justify-center pt-1 md:pt-4">
          <span className="lg:hidden">
            <Logo size="md" />
          </span>
          <span className="hidden lg:inline-flex">
            <Logo size="lg" />
          </span>
        </div>

        <div id="threshold" className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14">
          {/* Text column: normal document flow (right side in RTL) */}
          <div className="contents lg:block">
            {/* Beat 1 · the invitation */}
            <div className="order-1 flex flex-col items-center pt-4 text-center lg:min-h-[72svh] lg:items-start lg:justify-center lg:pt-0 lg:text-start">
              <h1 id="hero-title" className="max-w-xl text-[2.1rem] leading-[1.15] sm:text-5xl lg:text-6xl">
                תרבות ואירוח סביב שולחן אחד, ברמת השרון
              </h1>
              <p className="mt-4 max-w-md text-ink/85">
                <span className="tnum">45</span> אורחים, שולחן אחד ארוך של אוכל טוב, וסיפור אחר בכל פעם.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4 lg:justify-start">
                <a href="#upcoming" className="btn btn-solid">
                  לערבים הקרובים
                </a>
                <Link href="/private-events" className="link text-ink-muted">
                  אירוע פרטי
                </Link>
              </div>
            </div>

            {/* Beat 2 · the threshold: tonight's guest */}
            <div className="order-3 flex flex-col items-center pb-10 pt-8 text-center lg:min-h-[86svh] lg:items-start lg:justify-center lg:pb-24 lg:text-start">
              {story ? (
                <>
                  <p className="story-label mb-1 text-[0.75rem] opacity-80">הסיפור הבא</p>
                  <StoryLabel number={story.number} category={story.category_label} />
                  <p className={`mt-3 font-display text-[2.9rem] leading-[1.02] sm:text-6xl lg:text-7xl ${guest ? "" : "opacity-80"}`}>
                    {guest ?? story.guest_name ?? story.title}
                  </p>
                  {(guest || story.guest_name) && (
                    <p className="rule-title mt-3 font-display text-2xl text-gold lg:justify-start lg:before:hidden">{story.title}</p>
                  )}
                  {story.teaser && <p className="mt-5 max-w-md text-[1.05rem] text-ink/85">{story.teaser}</p>}
                  <p className="mt-6">
                    {formatDateLong(story.date)}
                    <span className="mx-2 text-gold">·</span>
                    קבלת פנים <span className="ltr tnum">{formatTime(story.doors_time)}</span>
                  </p>
                  {story.price_ils > 0 && (
                    <p className="mt-1 text-ink-muted">
                      <span className="ltr tnum">{formatPrice(story.price_ils)}</span> לאורח
                    </p>
                  )}
                  <SeatStatus free={featured!.seats.free} capacity={featured!.seats.capacity} state={featured!.state} className="mt-1 text-[0.95rem]" />
                  <Link href={`/stories/${story.slug}`} className="btn mt-7">
                    {featured!.state === "full" ? "לרשימת ההמתנה" : "לפרטים ולהרשמה"}
                  </Link>
                </>
              ) : (
                <>
                  <p className="font-display text-4xl">הסיפור הבא מתבשל.</p>
                  <p className="mt-3 max-w-sm text-ink-muted">המועדים החדשים יופיעו כאן. בינתיים אפשר לתכנן ערב משלכם.</p>
                  <Link href="/private-events" className="btn mt-7">
                    לתכנון אירוע פרטי
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* The frame: sticky on desktop while the text moves past */}
          <div className="order-2 lg:order-none">
            <div className="lg:sticky lg:top-[6svh]">
              <ThresholdFrame
                sectionId="threshold"
                className="mx-auto mt-7 h-[min(60svh,28rem)] w-full max-w-md lg:mt-0 lg:h-[86svh] lg:max-w-none"
              >
                {media}
              </ThresholdFrame>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
