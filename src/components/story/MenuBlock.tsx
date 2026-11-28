import { Star } from "@/components/brand/Brand";
import { RevealOnView } from "@/components/motion/RevealOnView";
import { parseMenuImage } from "@/lib/format";
import type { MenuSection } from "@/lib/types";

/**
 * "תפריט הערב": the back of the printed invitation, as live text.
 * Dishes are centred; approved dish photos sit at the edges (desktop) or
 * between the dish groups (mobile). Text never depends on the photos.
 */
export function MenuBlock({
  sections,
  subtitle,
  note,
  storyLabel,
  images = [],
}: {
  sections: MenuSection[];
  subtitle: string | null;
  note: string | null;
  storyLabel: React.ReactNode;
  images?: string[];
}) {
  const photos = images.slice(0, 4).map(parseMenuImage);
  // Desktop edge positions, alternating sides like the print reference.
  const edge = [
    "top-[14%] -end-[9%]",
    "top-[38%] -start-[9%]",
    "top-[60%] -end-[9%]",
    "top-[80%] -start-[9%]",
  ];

  return (
    <section
      id="menu"
      aria-labelledby="menu-title"
      className="frame relative scroll-mt-4 overflow-hidden bg-gradient-to-b from-wine/60 via-bg to-bg-deep px-6 py-14 text-center sm:px-12 md:py-20 lg:px-[17%]"
    >
      <div className="glow inset-x-[10%] top-0 h-40 opacity-50" />

      {photos.map(({ src, caption }, i) => (
        <RevealOnView
          key={src}
          className={`pointer-events-none absolute hidden aspect-square w-[24%] max-w-[15rem] overflow-hidden rounded-full shadow-[0_20px_50px_-20px_rgba(0,0,0,0.6)] lg:block ${edge[i]}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={caption ?? ""} loading="lazy" decoding="async" width={240} height={240} className="h-full w-full object-cover" />
        </RevealOnView>
      ))}

      <div className="relative">
        {storyLabel}
        <h2 id="menu-title" className="mt-3 text-5xl md:text-6xl">
          תפריט הערב
        </h2>
        {subtitle && <p className="rule-title mt-4 text-lg text-ink-muted">{subtitle}</p>}

        {sections.length === 0 ? (
          <p className="mt-10 text-ink-muted">התפריט ייחשף בקרוב.</p>
        ) : (
          <div className="mx-auto mt-10 flex max-w-xl flex-col gap-10">
            {sections.map((s, i) => (
              <div key={`${s.title}-${i}`}>
                {s.boxed ? (
                  <h3 className="mx-auto mb-5 w-fit border border-gold-warm/70 px-7 py-2 text-2xl text-ink shadow-[0_0_30px_-8px_var(--gold)] md:text-3xl">
                    {s.title}
                  </h3>
                ) : (
                  <h3 className="rule-title mb-4 text-2xl text-gold md:text-[1.75rem]">{s.title}</h3>
                )}
                <ul className="flex flex-col gap-2.5">
                  {s.dishes.map((d) => (
                    <li key={d} className="flex items-baseline justify-center gap-3 text-[1.05rem] leading-relaxed">
                      <Star className="h-2 w-2 translate-y-[-2px] opacity-80" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
                {/* Mobile: photos travel between the dish groups */}
                {photos[i] && i < sections.length - 1 && (
                  <RevealOnView className="mx-auto mt-8 aspect-[16/10] w-full max-w-sm overflow-hidden rounded-[2px] lg:hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photos[i].src} alt={photos[i].caption ?? ""} loading="lazy" decoding="async" width={384} height={240} className="h-full w-full object-cover" />
                  </RevealOnView>
                )}
              </div>
            ))}
          </div>
        )}
        {note && <p className="mt-12 text-sm text-gold/90">{note}</p>}
      </div>
    </section>
  );
}
