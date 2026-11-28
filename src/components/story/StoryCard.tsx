import Link from "next/link";
import { ArchIllustration } from "@/components/brand/Illustration";
import { StoryLabel } from "@/components/brand/Brand";
import { formatDateLong, formatPrice, formatTime } from "@/lib/format";
import type { StoryWithSeats } from "@/lib/stories";
import { SeatStatus, SeatTable } from "./SeatTable";

export function StoryHeading({
  guest,
  title,
  level = "h2",
  size = "md",
}: {
  guest: string | null;
  title: string;
  level?: "h1" | "h2" | "h3";
  size?: "md" | "lg";
}) {
  const H = level;
  const big = size === "lg" ? "text-[2.6rem] leading-[1.05] sm:text-6xl md:text-7xl" : "text-3xl md:text-4xl";
  const sub = size === "lg" ? "text-2xl md:text-3xl" : "text-xl md:text-2xl";
  if (guest) {
    return (
      <H className="flex flex-col gap-2">
        <span className={`${big} font-display text-ink ${guest.startsWith("[") ? "opacity-80" : ""}`}>{guest}</span>
        <span className={`${sub} font-display text-gold`}>{title}</span>
      </H>
    );
  }
  return <H className={`${big} font-display text-ink`}>{title}</H>;
}

/** The primary card: outlined as an arch. */
export function FeatureStoryCard({ item }: { item: StoryWithSeats }) {
  const { story, seats, state } = item;
  return (
    <article className="group relative mx-auto w-full max-w-md">
      <div className="arch relative border border-line bg-gradient-to-b from-wine/70 via-surface/40 to-bg px-6 pb-8 pt-10 text-center transition-colors duration-500 group-hover:border-gold/70 sm:px-10">
        <div className="glow inset-x-0 -top-10 h-56 opacity-60" />
        <ArchIllustration name={story.illustration} image={story.image} className="mx-auto mb-7 h-56 w-40 sm:h-64 sm:w-48" />
        <StoryLabel number={story.number} category={story.category_label} className="mb-3" />
        <StoryHeading guest={story.guest_name} title={story.title} level="h3" />
        {story.teaser && <p className="mx-auto mt-4 max-w-xs text-ink-muted">{story.teaser}</p>}
        <div className="mx-auto my-6 h-px w-16 bg-line" />
        <p className="text-[1.05rem]">{formatDateLong(story.date)}</p>
        <p className="mt-1 text-ink-muted">
          קבלת פנים <span className="ltr tnum">{formatTime(story.doors_time)}</span>
          <span className="mx-2 text-gold">·</span>
          <span className="ltr tnum">{formatPrice(story.price_ils)}</span> לאורח
        </p>
        <SeatTable capacity={seats.capacity} paid={seats.taken} className="mx-auto mt-6 max-w-[18rem]" />
        <SeatStatus free={seats.free} capacity={seats.capacity} state={state} className="mt-2 text-[0.95rem]" />
        <Link href={`/stories/${story.slug}`} className="btn mt-7">
          {state === "full" ? "לרשימת ההמתנה" : "לפרטים ולהרשמה"}
        </Link>
      </div>
    </article>
  );
}

/** Secondary cards: a quiet row with a small arch. */
export function StoryRow({ item }: { item: StoryWithSeats }) {
  const { story, seats, state } = item;
  return (
    <article className="group relative flex items-center gap-5 border-b border-line-soft py-6 last:border-b-0">
      <ArchIllustration name={story.illustration} image={story.image} className="h-28 w-20 shrink-0" />
      <div className="min-w-0 flex-1">
        <StoryLabel number={story.number} category={story.category_label} className="mb-1 text-[0.78rem]" />
        <h3 className="text-2xl">
          <Link href={`/stories/${story.slug}`} className="after:absolute after:inset-0 group-hover:text-gold-bright">
            {story.guest_name && !story.guest_name.startsWith("[") ? `${story.guest_name} · ` : ""}
            {story.title}
          </Link>
        </h3>
        <p className="mt-1 text-[0.95rem] text-ink-muted">
          {formatDateLong(story.date)}
          <span className="mx-2 text-gold">·</span>
          <span className="ltr tnum">{formatPrice(story.price_ils)}</span>
        </p>
        <SeatStatus free={seats.free} capacity={seats.capacity} state={state} className="text-sm" />
      </div>
      <span aria-hidden="true" className="hidden text-2xl text-gold transition-transform duration-500 group-hover:-translate-x-1 sm:block">
        ←
      </span>
    </article>
  );
}
