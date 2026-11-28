/** Hebrew display helpers. All event logic is in Asia/Jerusalem. */

const TZ = "Asia/Jerusalem";

const weekdayFmt = new Intl.DateTimeFormat("he-IL", { weekday: "long", timeZone: "UTC" });

/** '2026-12-20' → 'יום ראשון, 20.12.2026' */
export function formatDateLong(date: string): string {
  const [y, m, d] = date.split("-");
  const weekday = weekdayFmt.format(new Date(`${date}T12:00:00Z`));
  return `${weekday}, ${d}.${m}.${y}`;
}

/** '2026-12-20' → '20.12' */
export function formatDateShort(date: string): string {
  const [, m, d] = date.split("-");
  return `${d}.${m}`;
}

/** '2026-12-20' → 'יום ראשון' */
export function weekdayName(date: string): string {
  return weekdayFmt.format(new Date(`${date}T12:00:00Z`));
}

/** '19:30:00' → '19:30' */
export function formatTime(t: string): string {
  return t.slice(0, 5);
}

/** 300 → '300 ₪' */
export function formatPrice(ils: number): string {
  return `${ils.toLocaleString("he-IL")} ₪`;
}

/** Story number → two digits: 3 → '03' */
export function storyNumber(n: number): string {
  return String(n).padStart(2, "0");
}

/** Timestamp → 'יום שני, 21.12 בשעה 18:40' in Israel time. */
export function formatDateTime(ts: Date | string): string {
  const date = typeof ts === "string" ? new Date(ts) : ts;
  const parts = new Intl.DateTimeFormat("he-IL", {
    timeZone: TZ,
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("weekday")}, ${get("day")}.${get("month")} בשעה ${get("hour")}:${get("minute")}`;
}

/** Today's date in Israel as 'YYYY-MM-DD'. */
export function todayInIsrael(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Seats → Hebrew phrase ("מקום אחד", "2 מקומות"). */
export function seatsPhrase(n: number): string {
  return n === 1 ? "מקום אחד" : `${n} מקומות`;
}

export function guestsPhrase(n: number): string {
  return n === 1 ? "אורח אחד" : `${n} אורחים`;
}

const monthFmt = new Intl.DateTimeFormat("he-IL", { month: "long", timeZone: "UTC" });

/** '2027-01-03' → { day: '03', month: 'ינואר', weekday: 'יום ראשון' } for editorial date blocks */
export function dateParts(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  return { day: date.slice(8, 10), month: monthFmt.format(d), weekday: weekdayFmt.format(d) };
}

/** A menu photo entry is "URL" or "URL | dish name" (the caption must name the dish in the photo). */
export function parseMenuImage(entry: string): { src: string; caption: string | null } {
  const [src, ...rest] = entry.split("|");
  const caption = rest.join("|").trim();
  return { src: src.trim(), caption: caption || null };
}
