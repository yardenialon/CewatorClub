import { Star } from "@/components/brand/Brand";
import type { MenuSection } from "@/lib/types";

/** "תפריט הערב": the back of the printed invitation, as live text. */
export function MenuBlock({
  sections,
  subtitle,
  note,
  storyLabel,
}: {
  sections: MenuSection[];
  subtitle: string | null;
  note: string | null;
  storyLabel: React.ReactNode;
}) {
  return (
    <section id="menu" aria-labelledby="menu-title" className="frame relative overflow-hidden bg-gradient-to-b from-wine/50 via-bg to-bg-deep px-6 py-14 text-center sm:px-12 md:py-20">
      <div className="glow inset-x-[10%] top-0 h-40 opacity-50" />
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
              </div>
            ))}
          </div>
        )}
        {note && <p className="mt-12 text-sm text-gold/90">{note}</p>}
      </div>
    </section>
  );
}
