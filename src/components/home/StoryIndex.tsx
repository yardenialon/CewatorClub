"use client";

import Link from "next/link";
import { useState } from "react";
import { ArchIllustration } from "@/components/brand/Illustration";
import { dateParts, formatPrice } from "@/lib/format";
import type { Seats, Story, StoryState } from "@/lib/types";

export interface IndexItem {
  story: Pick<
    Story,
    | "id"
    | "slug"
    | "number"
    | "title"
    | "guest_name"
    | "category_label"
    | "date"
    | "price_ils"
    | "included"
    | "image"
    | "image_position"
    | "image_alt"
    | "illustration"
  >;
  seats: Pick<Seats, "free" | "capacity">;
  state: StoryState;
}

/**
 * Beat 3 · choose an evening. One editorial column, chronological.
 * Each row answers who, when and what is included. The row itself names the
 * guest, so nothing depends on hover; on desktop, hover or keyboard focus
 * also shows a larger portrait in the side frame.
 */
export function StoryIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState(0);
  const current = items[active]?.story;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:gap-16">
      <ol className="border-t border-line-soft">
        {items.map(({ story, seats, state }, i) => {
          const { day, month, weekday } = dateParts(story.date);
          const guest = story.guest_name && !story.guest_name.startsWith("[") ? story.guest_name : null;
          const status =
            state === "full"
              ? "הערב מלא · רשימת המתנה"
              : seats.free <= 10
                ? `נשארו ${seats.free} מקומות`
                : `${seats.capacity} אורחים בלבד`;
          return (
            <li key={story.id} className="border-b border-line-soft">
              <Link
                href={`/stories/${story.slug}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group grid grid-cols-[4.25rem_minmax(0,1fr)_3.5rem] items-center gap-4 py-6 sm:grid-cols-[5.5rem_minmax(0,1fr)_4.5rem] sm:gap-6"
              >
                {/* when */}
                <span className="flex flex-col items-center text-center leading-none">
                  <span className="tnum font-display text-[2.6rem] text-ink sm:text-5xl">{day}</span>
                  <span className="mt-1 text-[0.8rem] text-gold">{month}</span>
                  <span className="mt-1 text-[0.72rem] text-ink-muted">{weekday}</span>
                </span>
                {/* who and what */}
                <span className="min-w-0">
                  <span className="story-label block text-[0.72rem]">
                    סיפור <span className="tnum ltr">{String(story.number).padStart(2, "0")}</span> · {story.category_label}
                  </span>
                  <span className="mt-1 block font-display text-2xl leading-tight transition-colors duration-150 group-hover:text-gold-bright sm:text-[1.75rem]">
                    {guest ? `${guest} · ` : ""}
                    {story.title}
                  </span>
                  {story.included.length > 0 && (
                    <span className="mt-1.5 block text-[0.92rem] text-ink-muted">{story.included.slice(0, 3).join(" · ")}</span>
                  )}
                  <span className="mt-1.5 block text-[0.9rem]">
                    {story.price_ils > 0 && (
                      <>
                        <span className="ltr tnum">{formatPrice(story.price_ils)}</span>
                        <span className="mx-2 text-gold">·</span>
                      </>
                    )}
                    <span className={state === "full" ? "text-soldout" : seats.free <= 10 ? "text-gold-bright" : "text-ink-muted"}>
                      {status}
                    </span>
                  </span>
                </span>
                {/* compact portrait */}
                <ArchIllustration
                  name={story.illustration}
                  image={story.image}
                  position={story.image_position}
                  alt={story.image_alt ?? ""}
                  className="h-[4.75rem] w-14 sm:h-24 sm:w-[4.5rem]"
                />
              </Link>
            </li>
          );
        })}
      </ol>

      {/* Desktop preview frame */}
      {current && (
        <div className="hidden lg:block" aria-hidden="true">
          <div className="sticky top-10">
            <ArchIllustration
              key={current.id}
              name={current.illustration}
              image={current.image}
              position={current.image_position}
              className="fade-in mx-auto aspect-[5/7] w-full max-w-[19rem]"
            />
            <p className="mt-4 text-center font-display text-xl text-ink-muted">{current.title}</p>
          </div>
        </div>
      )}
    </div>
  );
}
