/**
 * Neutral line illustrations used until approved photography exists.
 * Objects only (a chair, a guitar, a table…), never people.
 */
export const ILLUSTRATIONS = {
  table: "שולחן ארוך ונרות",
  chair: "כיסא פנוי",
  guitar: "גיטרה אקוסטית",
  microphone: "מיקרופון",
  shapes: "עיגול, משולש וריבוע",
  glass: "כוס יין",
  door: "דלת פתוחה",
} as const;

export type IllustrationKey = keyof typeof ILLUSTRATIONS;

export function isIllustration(key: string): key is IllustrationKey {
  return key in ILLUSTRATIONS;
}

const stroke = {
  fill: "none",
  stroke: "var(--gold)",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  vectorEffect: "non-scaling-stroke" as const,
};
const faint = { ...stroke, strokeOpacity: 0.45 };

function Flame({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y - 8} rx="9" ry="14" fill="var(--gold-bright)" opacity="0.12" />
      <path d={`M${x} ${y - 14}c3 5 3 8 0 10c-3-2-3-5 0-10z`} fill="var(--gold-bright)" opacity="0.9" />
    </g>
  );
}

export function Art({ name }: { name: IllustrationKey }) {
  switch (name) {
    case "chair":
      return (
        <g>
          <path {...stroke} d="M70 70c0-14 60-14 60 0v62" />
          <path {...stroke} d="M70 70v62" />
          <path {...faint} d="M80 78v50M100 74v54M120 78v50" />
          <path {...stroke} d="M62 132h76l-4 10H66z" />
          <path {...stroke} d="M68 142l-6 58M132 142l6 58M84 142l-2 40M116 142l2 40" />
          <ellipse cx="100" cy="206" rx="56" ry="5" fill="var(--gold)" opacity="0.08" />
        </g>
      );
    case "guitar":
      return (
        <g transform="rotate(-18 100 120)">
          <path {...stroke} d="M100 120c-24 0-34 18-30 34c3 12-12 16-12 34c0 22 20 34 42 34s42-12 42-34c0-18-15-22-12-34c4-16-6-34-30-34z" />
          <circle {...stroke} cx="100" cy="176" r="12" />
          <path {...stroke} d="M94 120V36h12v84" />
          <path {...faint} d="M97 40v170M100 40v170M103 40v170" />
          <path {...stroke} d="M92 36l2-16h12l2 16z" />
          <path {...stroke} d="M86 206h28" />
        </g>
      );
    case "microphone":
      return (
        <g>
          <rect {...stroke} x="86" y="40" width="28" height="48" rx="14" />
          <path {...faint} d="M88 56h24M88 64h24M88 72h24" />
          <path {...stroke} d="M76 74c0 18 10 28 24 28s24-10 24-28" />
          <path {...stroke} d="M100 102v92M78 196h44" />
          <ellipse cx="100" cy="200" rx="46" ry="4" fill="var(--gold)" opacity="0.08" />
        </g>
      );
    case "shapes":
      return (
        <g>
          <circle {...stroke} cx="62" cy="128" r="24" />
          <path {...stroke} d="M100 98l28 50H72z" transform="translate(0 -6)" />
          <rect {...stroke} x="118" y="106" width="44" height="44" transform="translate(-2 -2)" />
          <path {...faint} d="M40 176h120" />
          <circle cx="100" cy="64" r="3" fill="var(--gold-bright)" />
        </g>
      );
    case "glass":
      return (
        <g>
          <path {...stroke} d="M76 52h48c2 30-6 52-24 54c-18-2-26-24-24-54z" />
          <path d="M78 74h44c-2 18-10 30-22 31c-12-1-20-13-22-31z" fill="var(--gold)" opacity="0.18" />
          <path {...stroke} d="M100 106v76M76 186c8-4 40-4 48 0" />
          <ellipse cx="100" cy="190" rx="40" ry="4" fill="var(--gold)" opacity="0.08" />
        </g>
      );
    case "door":
      return (
        <g>
          <path {...stroke} d="M58 200V90a42 42 0 0 1 84 0v110" />
          <path d="M66 200V92a34 34 0 0 1 68 0v108z" fill="var(--gold-bright)" opacity="0.1" />
          <path {...faint} d="M40 200h120" />
          <path {...faint} d="M78 200l-30 18M122 200l30 18" />
        </g>
      );
    case "table":
    default:
      return (
        <g>
          <path {...stroke} d="M24 150h152" />
          <path {...faint} d="M30 156h140" />
          <path {...stroke} d="M40 150v52M160 150v52" />
          <path {...stroke} d="M66 150v-36M100 150v-44M134 150v-36" />
          <path {...stroke} d="M60 150h12M94 150h12M128 150h12" />
          <Flame x={66} y={114} />
          <Flame x={100} y={106} />
          <Flame x={134} y={114} />
          <circle {...faint} cx="44" cy="140" r="7" />
          <circle {...faint} cx="156" cy="140" r="7" />
        </g>
      );
  }
}

/** Illustration inside an arch with a warm floor glow. */
export function ArchIllustration({
  name,
  image,
  alt,
  position,
  className = "",
}: {
  name: string;
  image?: string | null;
  alt?: string;
  /** CSS object-position focal point for photos */
  position?: string;
  className?: string;
}) {
  const key: IllustrationKey = isIllustration(name) ? name : "table";
  return (
    <div className={`relative ${className}`}>
      <div className="glow glow-breathe inset-x-[-12%] bottom-[-8%] h-1/2" />
      <div className="arch relative h-full w-full border border-line bg-gradient-to-b from-wine/60 via-bg to-bg-deep">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={alt ?? ""}
            loading="lazy"
            decoding="async"
            style={{ objectPosition: position }}
            className="h-full w-full object-cover [mask-image:linear-gradient(to_bottom,black_72%,transparent)]"
          />
        ) : (
          <svg viewBox="0 0 200 240" className="h-full w-full" role="img" aria-label={alt ?? ILLUSTRATIONS[key]}>
            <defs>
              <radialGradient id={`floor-${key}`} cx="50%" cy="85%" r="60%">
                <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="200" height="240" fill={`url(#floor-${key})`} />
            <g transform="translate(0 10)">
              <Art name={key} />
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}

/** Full-bleed illustration that crops like a photo (used inside the hero frame). */
export function IllustrationFill({ name, label }: { name: string; label?: string }) {
  const key: IllustrationKey = isIllustration(name) ? name : "table";
  return (
    <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label={label ?? ILLUSTRATIONS[key]}>
      <defs>
        <radialGradient id={`fill-floor-${key}`} cx="50%" cy="88%" r="70%">
          <stop offset="0%" stopColor="var(--gold)" stopOpacity="0.28" />
          <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fill-room" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--wine)" />
          <stop offset="1" stopColor="var(--bg-deep)" />
        </linearGradient>
      </defs>
      <rect x="-200" y="-200" width="600" height="640" fill="url(#fill-room)" />
      <rect x="-200" y="-200" width="600" height="640" fill={`url(#fill-floor-${key})`} />
      <g transform="translate(0 6)">
        <Art name={key} />
      </g>
    </svg>
  );
}
