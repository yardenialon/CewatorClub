import Link from "next/link";
import { parseMenuImage } from "@/lib/format";
import { scene } from "@/lib/scene";
import type { Story } from "@/lib/types";

/**
 * After the threshold: the space as it will look on the night, a dish from
 * this evening's menu, and a human moment. Desktop: one row. Mobile: a
 * vertical sequence — guest, space, dish, atmosphere. Empty slots disappear.
 */
export function EveningGallery({ story }: { story: Pick<Story, "slug" | "image" | "image_alt" | "image_position" | "menu_images" | "menu" | "title"> | undefined }) {
  const first = story?.menu_images?.[0];
  const dish = first ? parseMenuImage(first).src : null;
  const dishName = first ? parseMenuImage(first).caption : null;
  return (
    <section aria-labelledby="evening-title" className="mx-auto max-w-6xl px-5 pt-16 md:px-10 md:pt-24">
      <h2 id="evening-title" className="sr-only">
        בערב עצמו
      </h2>
      <div className="grid gap-4 md:grid-cols-12 md:gap-5">
        {/* Mobile only: the guest first (desktop saw them in the doorway) */}
        {story?.image && (
          <figure className="relative aspect-[4/5] overflow-hidden md:hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={story.image} alt={story.image_alt ?? ""} loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: story.image_position }} />
          </figure>
        )}

        <figure className="relative overflow-hidden md:col-span-7 md:row-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={scene.space} alt={scene.spaceAlt} width={667} height={667} loading="lazy" decoding="async" className="aspect-[4/3] h-full w-full object-cover md:aspect-auto" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-bg-deep/90 to-transparent px-5 pb-4 pt-12 text-[0.95rem] text-ink/90">
            שולחן אחד ארוך, אור נרות, <span className="tnum">45</span> מקומות
          </figcaption>
        </figure>

        {dish && story && (
          <Link href={`/stories/${story.slug}#menu`} className="group relative block overflow-hidden md:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={dish} alt={dishName ?? "מנה מתפריט הערב"} width={600} height={600} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-bg-deep/90 to-transparent px-5 pb-4 pt-12">
              <span className="text-[0.95rem] text-ink/90">{dishName ?? "מתפריט הערב"}</span>
              <span className="link shrink-0 text-[0.95rem]">לתפריט המלא</span>
            </span>
          </Link>
        )}

        {scene.human && (
          <figure className="relative overflow-hidden md:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={scene.human} alt={scene.humanAlt} loading="lazy" decoding="async" className="aspect-[4/3] w-full object-cover" />
          </figure>
        )}
      </div>
    </section>
  );
}
