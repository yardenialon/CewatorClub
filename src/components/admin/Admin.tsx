import type { RegistrationStatus, Visibility, WaitlistStatus } from "@/lib/types";

export function Flash({ ok, err }: { ok?: string; err?: string }) {
  if (!ok && !err) return null;
  return (
    <div
      role={err ? "alert" : "status"}
      className={`no-print mb-6 border px-4 py-3 ${err ? "border-err/50 bg-[var(--err-bg)] text-err" : "border-ok/40 bg-[var(--ok-bg)] text-ok"}`}
    >
      {err ?? ok}
    </div>
  );
}

const VIS: Record<Visibility, [string, string]> = {
  draft: ["טיוטה", "border-ink-muted/40 text-ink-muted"],
  invite_only: ["בהזמנה בלבד", "border-gold/50 text-gold"],
  public: ["פורסם", "border-ok/50 text-ok"],
};

export function VisibilityBadge({ v }: { v: Visibility }) {
  const [label, cls] = VIS[v];
  return <span className={`inline-block border px-2 py-0.5 text-xs ${cls}`}>{label}</span>;
}

const REG: Record<RegistrationStatus | WaitlistStatus, [string, string]> = {
  held: ["ממתין לתשלום", "text-gold-bright"],
  paid: ["שולם", "text-ok"],
  cancelled: ["בוטל", "text-ink-muted line-through"],
  expired: ["פג", "text-ink-muted"],
  waiting: ["ממתין", "text-gold"],
  offered: ["הוצע מקום", "text-gold-bright"],
  converted: ["הומר להזמנה", "text-ok"],
  removed: ["הוסר", "text-ink-muted"],
};

export function StatusText({ s }: { s: RegistrationStatus | WaitlistStatus }) {
  const [label, cls] = REG[s];
  return <span className={`text-sm font-semibold ${cls}`}>{label}</span>;
}

export function Stat({ label, value, tone }: { label: string; value: number | string; tone?: "gold" | "ok" | "muted" }) {
  const color = tone === "gold" ? "text-gold-bright" : tone === "ok" ? "text-ok" : "text-ink";
  return (
    <div className="border border-line-soft bg-surface/40 px-4 py-3">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className={`tnum mt-1 text-3xl font-display ${color}`}>{value}</p>
    </div>
  );
}

export function MiniButton({
  children,
  tone = "default",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "default" | "gold" | "danger" }) {
  const cls = {
    default: "border-line text-ink hover:border-gold hover:text-gold-bright",
    gold: "border-gold bg-gold text-bg hover:bg-gold-bright",
    danger: "border-err/50 text-err hover:bg-[var(--err-bg)]",
  }[tone];
  return (
    <button {...rest} className={`min-h-9 border px-3 text-sm transition-colors disabled:opacity-40 ${cls} ${rest.className ?? ""}`}>
      {children}
    </button>
  );
}
