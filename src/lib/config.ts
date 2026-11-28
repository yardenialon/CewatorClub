/**
 * Runtime configuration. Everything the owners still need to supply (TBD in the
 * brief) lives here or in env vars, so nothing is invented in page code.
 */
const env = (key: string) => (process.env[key] ?? "").trim();

export const config = {
  siteUrl: env("NEXT_PUBLIC_SITE_URL") || "http://localhost:3000",
  timezone: "Asia/Jerusalem",

  /** Digits only, international format without "+", e.g. 9725XXXXXXXX. Empty = buttons hidden. */
  whatsappNumber: env("NEXT_PUBLIC_WHATSAPP_NUMBER").replace(/\D/g, ""),
  whatsappGroupUrl: env("NEXT_PUBLIC_WHATSAPP_GROUP_URL"),
  instagramHandle: env("NEXT_PUBLIC_INSTAGRAM_HANDLE").replace(/^@/, ""),

  /** Venue address. Empty = placeholder text, address only in confirmation. */
  venueAddress: env("VENUE_ADDRESS"),
  parkingNote: env("VENUE_PARKING_NOTE"),
  area: "רמת השרון",

  /** Private events: show "מ-300 ₪ לאורח". Off by default (price TBD). */
  showPrivateEventPrice: env("SHOW_PRIVATE_EVENT_PRICE") === "true",
  privateEventPriceFrom: Number(env("PRIVATE_EVENT_PRICE_FROM") || 300),

  adminEmails: env("ADMIN_EMAILS")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),
  ownerNotifyEmails: (env("OWNER_NOTIFY_EMAILS") || env("ADMIN_EMAILS"))
    .split(",")
    .map((e) => e.trim())
    .filter(Boolean),

  emailFrom: env("EMAIL_FROM") || "PNIMA <hello@pnima.club>",
  resendApiKey: env("RESEND_API_KEY"),
};

export const placeholders = {
  address: "כתובת מדויקת תישלח באישור ההרשמה",
  payment: "פרטי התשלום יישלחו בוואטסאפ",
  guest: "[שם האורח]",
};

export function whatsappLink(text?: string, number = config.whatsappNumber): string | null {
  if (!number) return null;
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${number}${q}`;
}

export function instagramLink(): string | null {
  return config.instagramHandle ? `https://instagram.com/${config.instagramHandle}` : null;
}
