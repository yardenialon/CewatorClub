import Link from "next/link";
import { Logo, StoryLabel } from "@/components/brand/Brand";
import { DoorScene } from "@/components/motion/DoorScene";
import { SeatStatus } from "@/components/story/SeatTable";
import { formatDateLong, formatPrice, formatTime } from "@/lib/format";
import { scene } from "@/lib/scene";
import type { StoryWithSeats } from "@/lib/stories";

/**
 * Home entrance: a closed arched door that opens inward on scroll and reveals
 * the next evening. The featured story is the soonest public one (or, for a
 * logged-in owner, a draft passed as ?preview=slug). Swapping the story never
 * touches the animation: it reads only the portrait and its focal point.
 */
export function DoorHero({ featured, preview = false }: { featured: StoryWithSeats | undefined; preview?: boolean }) {
  const story = featured?.story;
  const guest = story?.guest_name && !story.guest_name.startsWith("[") ? story.guest_name : null;

  return (
    <DoorScene id="door" className="relative h-[170svh] lg:h-[200svh]">
      {/* No JS: show the open composition */}
      <noscript
        dangerouslySetInnerHTML={{ __html: "<style>.door-scene{--angle:85deg;--portrait:1;--a:0;--b:1;--spill:1;--room:1;--shade:.6}</style>" }}
      />

      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className="flex justify-center pt-2 lg:pt-5">
          <span className="lg:hidden">
            <Logo size="sm" />
          </span>
          <span className="hidden lg:inline">
            <Logo size="md" />
          </span>
        </div>

        <div className="mx-auto grid min-h-0 w-full max-w-6xl flex-1 grid-rows-[auto_minmax(0,1fr)] items-center gap-3 px-5 pb-4 md:px-10 lg:grid-cols-2 lg:grid-rows-1 lg:gap-12 lg:pb-10">
          {/* Live text, two states in one slot (right side on desktop, above the door on mobile) */}
          <div className="door-text grid text-center lg:text-start">
            <div className="door-a [grid-area:1/1] flex flex-col items-center justify-center lg:items-start">
              <h1 className="max-w-lg text-[1.95rem] leading-[1.15] sm:text-4xl lg:text-[3.4rem]">תרבות ואירוח סביב שולחן אחד, ברמת השרון</h1>
              <p className="mt-3 hidden max-w-md text-ink/85 sm:block">
                <span className="tnum">45</span> אורחים, שולחן אחד ארוך של אוכל טוב, וסיפור אחר בכל פעם.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 lg:mt-7 lg:justify-start">
                {story ? (
                  <Link href={`/stories/${story.slug}`} className="btn btn-solid">
                    לערב הקרוב
                  </Link>
                ) : (
                  <a href="#upcoming" className="btn btn-solid">
                    לערבים הקרובים
                  </a>
                )}
                <Link href="/private-events" className="link text-ink-muted">
                  אירוע פרטי
                </Link>
              </div>
            </div>

            <div className="door-b [grid-area:1/1] flex flex-col items-center justify-center lg:items-start">
              {story ? (
                <>
                  {preview && <p className="mb-3 bg-gold px-3 py-1 text-sm font-semibold text-bg">תצוגה מקדימה · טיוטה</p>}
                  <StoryLabel number={story.number} category={story.category_label} />
                  <p className={`mt-1 font-display text-[2.3rem] leading-[1.02] sm:text-6xl lg:mt-2 lg:text-[4.6rem] ${guest ? "" : "opacity-80"}`}>
                    {guest ?? story.guest_name ?? story.title}
                  </p>
                  {(guest || story.guest_name) && <p className="mt-1 font-display text-xl text-gold sm:text-2xl lg:mt-2 lg:text-3xl">{story.title}</p>}
                  <p className="mt-2 text-[0.98rem] lg:mt-4 lg:text-[1.02rem]">
                    {formatDateLong(story.date)}
                    <span className="mx-2 text-gold">·</span>
                    קבלת פנים <span className="ltr tnum">{formatTime(story.doors_time)}</span>
                  </p>
                  <div className="mt-1 flex flex-wrap items-baseline justify-center gap-x-2 text-[0.95rem] text-ink-muted lg:justify-start">
                    {story.price_ils > 0 && (
                      <>
                        <span>
                          <span className="ltr tnum">{formatPrice(story.price_ils)}</span> לאורח
                        </span>
                        <span className="text-gold">·</span>
                      </>
                    )}
                    <SeatStatus free={featured!.seats.free} capacity={featured!.seats.capacity} state={featured!.state} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 lg:mt-5 lg:justify-start">
                    {featured!.state === "open" || featured!.state === "full" ? (
                      <Link href={`/stories/${story.slug}#register`} className="btn btn-solid">
                        {featured!.state === "full" ? "לרשימת ההמתנה" : "להזמנת מקומות"}
                      </Link>
                    ) : (
                      <a href="#upcoming" className="btn btn-solid">
                        לערבים נוספים
                      </a>
                    )}
                    {story.menu.length > 0 && (
                      <Link href={`/stories/${story.slug}#menu`} className="link">
                        לתפריט הערב
                      </Link>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <p className="font-display text-4xl">הסיפור הבא מתבשל.</p>
                  <p className="mt-3 max-w-sm text-ink-muted">המועדים החדשים יופיעו כאן. בינתיים אפשר לארח ערב משלכם.</p>
                  <Link href="/private-events" className="btn mt-6">
                    לתכנון אירוע פרטי
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* The door (left on desktop) */}
          <div className="flex h-full min-h-0 items-end justify-center lg:items-center">
            <div className="door">
              <div className="door-spill" aria-hidden="true" />
              <div className="door-jamb">
                <span className="door-hinge" style={{ top: "18%" }} aria-hidden="true" />
                <span className="door-hinge" style={{ top: "50%" }} aria-hidden="true" />
                <span className="door-hinge" style={{ top: "82%" }} aria-hidden="true" />
                <div className="door-opening">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="door-room" src={scene.room} alt={scene.spaceAlt} width={530} height={1196} fetchPriority="high" decoding="async" />
                  {story?.image && (
                    <div className="door-portrait">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={story.image}
                        alt={story.image_alt ?? guest ?? story.title}
                        decoding="async"
                        style={{ objectPosition: story.image_position }}
                      />
                    </div>
                  )}
                  <div className="door-leaf" style={{ backgroundImage: `url(${scene.leaf})` }} aria-hidden="true" />
                </div>
                <div className="door-sill" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DoorScene>
  );
}
