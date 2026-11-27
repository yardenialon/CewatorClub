/**
 * "One long table": every seat of the evening drawn around a single table.
 * Seats fill from the head of the table (right, in RTL), alternating sides,
 * like guests sitting down. Purely visual: the text next to it carries the meaning.
 */
export function SeatTable({
  capacity,
  paid,
  held = 0,
  preview = 0,
  detailed = false,
  className = "",
}: {
  capacity: number;
  paid: number;
  held?: number;
  /** seats the visitor is about to take (lit softly) */
  preview?: number;
  /** admin: distinguish paid from held */
  detailed?: boolean;
  className?: string;
}) {
  const perSide = Math.ceil(capacity / 2);
  const W = 600;
  const pad = 18;
  const step = (W - pad * 2) / perSide;
  const r = Math.min(5.2, step * 0.32);
  const taken = paid + held;

  const seats = Array.from({ length: capacity }, (_, i) => {
    const col = Math.floor(i / 2);
    const top = i % 2 === 0;
    const x = W - pad - step * (col + 0.5);
    const y = top ? 18 : 74;
    let kind: "paid" | "held" | "preview" | "free" = "free";
    if (i < paid) kind = "paid";
    else if (i < taken) kind = detailed ? "held" : "paid";
    else if (i < taken + preview) kind = "preview";
    return { x, y, kind, i };
  });

  return (
    <svg viewBox={`0 0 ${W} 92`} className={`w-full ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id="tabletop" x1="0" x2="1">
          <stop offset="0" stopColor="var(--gold)" stopOpacity="0.05" />
          <stop offset="0.5" stopColor="var(--gold)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--gold)" stopOpacity="0.05" />
        </linearGradient>
        <pattern id="held-hatch" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="1.4" height="3" fill="var(--gold)" />
        </pattern>
      </defs>
      <rect x={pad - 6} y={34} width={W - pad * 2 + 12} height={24} rx={12} fill="url(#tabletop)" stroke="var(--line)" />
      {seats.map((s) => {
        const common = { cx: s.x, cy: s.y, r };
        switch (s.kind) {
          case "paid":
            return <circle key={s.i} {...common} fill="var(--gold)" fillOpacity={detailed ? 0.95 : 0.55} />;
          case "held":
            return <circle key={s.i} {...common} fill="url(#held-hatch)" stroke="var(--gold)" strokeWidth={1} />;
          case "preview":
            return (
              <g key={s.i}>
                <circle cx={s.x} cy={s.y} r={r * 2.4} fill="var(--gold-bright)" opacity={0.18} />
                <circle {...common} fill="var(--gold-bright)" />
              </g>
            );
          default:
            return <circle key={s.i} {...common} fill="none" stroke="var(--gold)" strokeOpacity={0.7} strokeWidth={1.1} />;
        }
      })}
    </svg>
  );
}

/** Text status for seats. Gold-bright when 10 or fewer remain. */
export function SeatStatus({
  free,
  capacity,
  state,
  className = "",
}: {
  free: number;
  capacity: number;
  state: "open" | "full" | "closed" | "past";
  className?: string;
}) {
  if (state === "past") return <p className={`text-ink-muted ${className}`}>הערב הזה כבר סופר</p>;
  if (state === "closed") return <p className={`text-soldout ${className}`}>ההרשמה לערב הזה נסגרה</p>;
  if (state === "full")
    return (
      <p className={`text-soldout ${className}`}>
        הערב מלא <span aria-hidden="true">·</span> אפשר להצטרף לרשימת ההמתנה
      </p>
    );
  const low = free <= 10;
  return (
    <p className={`${low ? "text-gold-bright" : "text-ink-muted"} ${className}`}>
      {free === 1 ? (
        <>נשאר מקום אחד מתוך <span className="tnum">{capacity}</span></>
      ) : (
        <>
          נשארו <span className="tnum font-semibold">{free}</span> מקומות מתוך <span className="tnum">{capacity}</span>
        </>
      )}
    </p>
  );
}
