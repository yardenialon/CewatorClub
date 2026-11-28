import Link from "next/link";
import { storyNumber } from "@/lib/format";

/**
 * Logo files. TEMPORARY: both are clean crops of the approved lockup on the
 * identity board (transparent background). When the final SVG arrives, put it
 * in /public/brand/ and change these two paths. Nothing else needs to change.
 */
export const BRAND_LOGO_SRC: string | null = "/brand/pnima-lockup.webp"; // arch + monogram + PNIMA + tagline, 490×443
export const BRAND_MARK_SRC: string | null = "/brand/pnima-mark.webp"; // arch + monogram only, 284×312

/** Arch outline (doorway). Draws with a hairline; optional soft light at its foot. */
export function ArchOutline({
  className = "",
  glow = false,
  strokeWidth = 1.2,
}: {
  className?: string;
  glow?: boolean;
  strokeWidth?: number;
}) {
  return (
    <svg viewBox="0 0 100 140" className={className} aria-hidden="true" fill="none">
      <defs>
        <radialGradient id="arch-light" cx="50%" cy="100%" r="75%">
          <stop offset="0%" stopColor="var(--gold-bright)" stopOpacity="0.55" />
          <stop offset="45%" stopColor="var(--gold)" stopOpacity="0.16" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>
      </defs>
      {glow && <path d="M6 138V50a44 44 0 0 1 88 0v88z" fill="url(#arch-light)" />}
      <path d="M6 138V50a44 44 0 0 1 88 0v88" stroke="var(--gold)" strokeWidth={strokeWidth} vectorEffect="non-scaling-stroke" />
      <path
        d="M12 138V51a38 38 0 0 1 76 0v87"
        stroke="var(--gold)"
        strokeOpacity="0.4"
        strokeWidth={strokeWidth * 0.7}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** The brand lockup: arch + PNIMA + tagline. */
export function Logo({ size = "md", tagline = true }: { size?: "sm" | "md" | "lg"; tagline?: boolean }) {
  if (BRAND_LOGO_SRC && tagline) {
    // The lockup is artwork: fixed size per breakpoint, never stretched or scaled with scroll.
    const h = { sm: 64, md: 104, lg: 150 }[size];
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={BRAND_LOGO_SRC}
        alt="PNIMA · כל ערב, סיפור אחר"
        width={Math.round((h * 490) / 443)}
        height={h}
        decoding="async"
        style={{ height: h, width: "auto" }}
      />
    );
  }
  const archSize = { sm: "w-7 h-10", md: "w-12 h-[4.2rem]", lg: "w-20 h-28" }[size];
  const word = { sm: "text-[0.95rem]", md: "text-xl", lg: "text-3xl" }[size];
  return (
    <span className="inline-flex flex-col items-center gap-1.5" aria-label="PNIMA · כל ערב, סיפור אחר" role="img">
      <ArchOutline className={archSize} glow />
      <span className={`wordmark ltr text-ink ${word}`}>PNIMA</span>
      {tagline && (
        <span className="flex items-center gap-2 text-[0.72rem] tracking-wider text-gold">
          <Star className="h-2 w-2" />
          כל ערב, סיפור אחר
          <Star className="h-2 w-2" />
        </span>
      )}
    </span>
  );
}

export function LogoLink({ size = "sm" }: { size?: "sm" | "md" }) {
  return (
    <Link href="/" className="inline-flex items-center gap-3 rounded-sm" aria-label="PNIMA, לדף הבית">
      {BRAND_MARK_SRC ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={BRAND_MARK_SRC} alt="" width={size === "sm" ? 36 : 48} height={size === "sm" ? 40 : 53} style={{ height: size === "sm" ? 40 : 53, width: "auto" }} />
      ) : (
        <ArchOutline className={size === "sm" ? "h-9 w-6" : "h-12 w-9"} glow />
      )}
      <span className="wordmark ltr text-[1.05rem] text-ink">PNIMA</span>
    </Link>
  );
}

/** Four-point star ✦ as SVG so it renders identically everywhere. */
export function Star({ className = "h-2.5 w-2.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 10 10" className={`inline-block shrink-0 text-gold ${className}`} aria-hidden="true">
      <path d="M5 0C5.35 3.2 6.8 4.65 10 5 6.8 5.35 5.35 6.8 5 10 4.65 6.8 3.2 5.35 0 5 3.2 4.65 4.65 3.2 5 0z" fill="currentColor" />
    </svg>
  );
}

export function Divider({ star = true, className = "" }: { star?: boolean; className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-14 bg-gradient-to-l from-gold-warm/80 to-transparent" />
      {star && <Star className="h-2.5 w-2.5" />}
      <span className="h-px w-14 bg-gradient-to-r from-gold-warm/80 to-transparent" />
    </div>
  );
}

export function StoryLabel({ number, category, className = "" }: { number: number; category: string; className?: string }) {
  return (
    <p className={`story-label ${className}`}>
      סיפור <span className="tnum ltr">{storyNumber(number)}</span>
      <span className="mx-2 opacity-70">·</span>
      {category}
    </p>
  );
}

export function StarList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex items-baseline gap-3">
          <Star className="h-2.5 w-2.5 translate-y-[-1px]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
