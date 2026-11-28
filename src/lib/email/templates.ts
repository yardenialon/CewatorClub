/**
 * Transactional emails: Hebrew, RTL, in the brand look.
 * Table-based markup and inline styles for email-client compatibility.
 */
import { config, placeholders } from "../config";
import { formatDateLong, formatDateTime, formatPrice, formatTime, guestsPhrase, storyNumber } from "../format";
import { formatPhoneLocal } from "../phone";
import type { Inquiry, Registration, Story, WaitlistEntry } from "../types";

const C = {
  bg: "#2A0810",
  deep: "#1D050A",
  surface: "#3A0F18",
  gold: "#E3A67F",
  goldBright: "#F6CFA8",
  ink: "#F5EADD",
  muted: "#C8AA9B",
  line: "#6B3A33",
};

const esc = (s: string | null | undefined) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const ltr = (s: string) => `<span dir="ltr" style="unicode-bidi:isolate">${esc(s)}</span>`;

function layout(opts: { preheader: string; body: string; footerNote?: string }) {
  return `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link href="https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;500&display=swap" rel="stylesheet">
<meta name="color-scheme" content="dark"><title>PNIMA</title></head>
<body style="margin:0;padding:0;background:${C.deep};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.deep};">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.bg};border:1px solid ${C.line};">
<tr><td style="padding:10px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${C.line};">
<tr><td align="center" style="padding:36px 24px 8px;">
  <div style="width:34px;height:46px;border:1px solid ${C.gold};border-bottom:none;border-radius:17px 17px 0 0;margin:0 auto 10px;"></div>
  <div dir="ltr" style="font-family:Georgia,'Times New Roman',serif;letter-spacing:0.35em;font-size:20px;color:${C.ink};padding-left:0.35em;">PNIMA</div>
  <div style="font-family:'Frank Ruhl Libre',David,'Times New Roman',serif;font-size:12px;color:${C.gold};margin-top:6px;">✦ כל ערב, סיפור אחר ✦</div>
</td></tr>
<tr><td style="padding:8px 28px 32px;font-family:'Frank Ruhl Libre',David,'Times New Roman',serif;font-size:16px;line-height:1.7;color:${C.ink};text-align:right;" dir="rtl">
${opts.body}
</td></tr>
</table></td></tr></table>
<p style="font-family:'Frank Ruhl Libre',David,'Times New Roman',serif;font-size:12px;color:${C.muted};margin:16px 0 0;" dir="rtl">${opts.footerNote ?? "PNIMA · רמת השרון"}</p>
</td></tr></table></body></html>`;
}

const h1 = (t: string) =>
  `<h1 style="font-family:'Frank Ruhl Libre',David,'Times New Roman',serif;font-weight:normal;font-size:26px;line-height:1.3;margin:12px 0 6px;color:${C.ink};text-align:center;">${t}</h1>`;
const label = (story: Story) =>
  `<p style="margin:0;text-align:center;color:${C.gold};font-size:13px;letter-spacing:0.12em;">סיפור ${ltr(storyNumber(story.number))} · ${esc(story.category_label)}</p>`;
const rule = `<div style="height:1px;background:${C.line};margin:22px auto;width:120px;"></div>`;
const p = (t: string, muted = false) => `<p style="margin:0 0 12px;color:${muted ? C.muted : C.ink};">${t}</p>`;

function detailsTable(rows: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.surface};border:1px solid ${C.line};margin:16px 0;">
${rows
  .map(
    ([k, v]) =>
      `<tr><td style="padding:10px 14px;color:${C.muted};font-size:14px;width:38%;border-bottom:1px solid ${C.line};">${k}</td><td style="padding:10px 14px;color:${C.ink};border-bottom:1px solid ${C.line};">${v}</td></tr>`,
  )
  .join("")}
</table>`;
}

function button(href: string, text: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:20px auto;"><tr><td style="border:1px solid ${C.gold};background:${C.gold};">
<a href="${esc(href)}" style="display:inline-block;padding:13px 28px;color:${C.bg};font-weight:bold;text-decoration:none;font-family:'Frank Ruhl Libre',David,'Times New Roman',serif;">${t(text)}</a></td></tr></table>`;
}
const t = esc;

function eveningRows(story: Story, reg: { party_size: number; reference?: string }) {
  const rows: [string, string][] = [
    ["הערב", `${esc(story.title)}`],
    ["מועד", esc(formatDateLong(story.date))],
    ["קבלת פנים", ltr(formatTime(story.doors_time))],
    ["תחילת הערב", ltr(formatTime(story.start_time))],
    ["מספר אורחים", esc(guestsPhrase(reg.party_size))],
    ["סכום", ltr(formatPrice(story.price_ils * reg.party_size))],
  ];
  if (reg.reference) rows.unshift(["מספר הזמנה", ltr(reg.reference)]);
  return rows;
}

function paymentBlock(story: Story) {
  if (story.payment_url) {
    return (
      p("כדי לאשר את המקומות, נשאר רק להעביר תשלום:") +
      button(story.payment_url, "לתשלום") +
      (story.payment_note ? p(esc(story.payment_note), true) : "")
    );
  }
  return p(esc(story.payment_note || placeholders.payment));
}

const bookingUrl = (reg: Registration) => `${config.siteUrl}/booking/${reg.token}`;

// ───────────────────────── guest emails ─────────────────────────

export function registrationReceivedEmail(story: Story, reg: Registration) {
  return {
    template: "registration_received",
    subject: `שמרנו לכם מקום · סיפור ${storyNumber(story.number)}`,
    html: layout({
      preheader: `המקומות מוחזקים עבורכם עד ${reg.hold_expires_at ? formatDateTime(reg.hold_expires_at) : ""}`,
      body:
        label(story) +
        h1("שמרנו לכם מקום") +
        rule +
        p(`${esc(reg.name)}, שמחים שאתם מגיעים.`) +
        p(
          `המקומות מוחזקים עבורכם עד <strong style="color:${C.goldBright}">${esc(reg.hold_expires_at ? formatDateTime(reg.hold_expires_at) : "")}</strong>. ההרשמה תאושר אחרי התשלום.`,
        ) +
        detailsTable(eveningRows(story, reg)) +
        paymentBlock(story) +
        button(bookingUrl(reg), "לצפייה בהזמנה") +
        p(`${esc(placeholders.address)}.`, true),
    }),
  };
}

export function paymentConfirmedEmail(story: Story, reg: Registration) {
  const address = story.show_address && config.venueAddress ? config.venueAddress : config.venueAddress || placeholders.address;
  const rows = eveningRows(story, reg);
  rows.push(["כתובת", esc(address)]);
  if (config.parkingNote) rows.push(["חניה", esc(config.parkingNote)]);
  return {
    template: "payment_confirmed",
    subject: `המקומות שלכם שמורים · ${story.title}`,
    html: layout({
      preheader: `נתראה ב${formatDateLong(story.date)}`,
      body:
        label(story) +
        h1("המקומות שלכם שמורים") +
        p(`<span style="display:block;text-align:center;color:${C.gold}">נתראה בפנימה.</span>`) +
        rule +
        detailsTable(rows) +
        p("הדלתות נפתחות בשעת קבלת הפנים. אם משהו משתנה, פשוט ענו למייל הזה.", true) +
        button(bookingUrl(reg), "פרטי ההזמנה"),
    }),
  };
}

export function waitlistAddedEmail(story: Story, entry: WaitlistEntry, position: number) {
  return {
    template: "waitlist_added",
    subject: `אתם ברשימת ההמתנה · סיפור ${storyNumber(story.number)}`,
    html: layout({
      preheader: "אם יתפנה מקום, נפנה אליכם לפי הסדר",
      body:
        label(story) +
        h1("אתם ברשימת ההמתנה") +
        rule +
        p(`${esc(entry.name)}, אין כרגע מספיק מקומות פנויים לכל הקבוצה שלכם.`) +
        p(
          `רשמנו אתכם לרשימת ההמתנה (${esc(guestsPhrase(entry.party_size))}), מקום ${ltr(String(position))} בתור. אם יתפנה מקום לכל הקבוצה, נשלח לכם מייל עם פרטי התשלום ונשמור לכם את המקומות לזמן מוגבל.`,
        ) +
        detailsTable([
          ["הערב", esc(story.title)],
          ["מועד", esc(formatDateLong(story.date))],
        ]),
    }),
  };
}

export function seatOfferedEmail(story: Story, reg: Registration) {
  return {
    template: "seat_offered",
    subject: `התפנה לכם מקום · סיפור ${storyNumber(story.number)}`,
    html: layout({
      preheader: "המקומות מחכים לכם, לזמן מוגבל",
      body:
        label(story) +
        h1("התפנה לכם מקום") +
        rule +
        p(`${esc(reg.name)}, יש לנו בשורה: התפנו מקומות לערב.`) +
        p(
          `שמרנו אותם עבורכם עד <strong style="color:${C.goldBright}">${esc(reg.hold_expires_at ? formatDateTime(reg.hold_expires_at) : "")}</strong>. אחרי המועד הזה נציע אותם לבאים בתור.`,
        ) +
        detailsTable(eveningRows(story, reg)) +
        paymentBlock(story) +
        button(bookingUrl(reg), "לצפייה בהזמנה"),
    }),
  };
}

export function holdExpiredEmail(story: Story, reg: Registration) {
  return {
    template: "hold_expired",
    subject: `ההחזקה פגה · סיפור ${storyNumber(story.number)}`,
    html: layout({
      preheader: "המקומות שוחררו",
      body:
        label(story) +
        h1("ההחזקה על המקומות פגה") +
        rule +
        p(`${esc(reg.name)}, לא קיבלנו תשלום עד המועד, ולכן המקומות שוחררו.`) +
        p("אם עדיין תרצו להגיע, אפשר לנסות להירשם שוב מעמוד הערב. אם הערב מלא, תיכנסו לרשימת ההמתנה.") +
        button(`${config.siteUrl}/stories/${story.slug}`, "לעמוד הערב"),
    }),
  };
}

export function existingBookingEmail(story: Story, reg: Registration) {
  return {
    template: "existing_booking",
    subject: `פרטי ההזמנה שלכם · סיפור ${storyNumber(story.number)}`,
    html: layout({
      preheader: "כבר יש לכם הזמנה לערב הזה",
      body:
        label(story) +
        h1("כבר יש לכם הזמנה לערב הזה") +
        rule +
        detailsTable(eveningRows(story, reg)) +
        (reg.status === "held" ? paymentBlock(story) : "") +
        button(bookingUrl(reg), "לצפייה בהזמנה"),
    }),
  };
}

// ───────────────────────── owner emails ─────────────────────────

export function ownerRegistrationEmail(story: Story, kind: "held" | "waitlisted", person: Registration | WaitlistEntry, seatsFree: number) {
  const what = kind === "held" ? "הרשמה חדשה" : "הצטרפות לרשימת ההמתנה";
  return {
    template: "owner_registration",
    subject: `${what} · ${storyNumber(story.number)} · ${person.name} (${person.party_size})`,
    html: layout({
      preheader: `${person.name}, ${guestsPhrase(person.party_size)}`,
      body:
        label(story) +
        h1(what) +
        detailsTable([
          ["שם", esc(person.name)],
          ["טלפון", ltr(formatPhoneLocal(person.phone))],
          ["אימייל", ltr(person.email)],
          ["אורחים", ltr(String(person.party_size))],
          ["הערות תזונה", esc(person.dietary_notes || "—")],
          ["מקומות פנויים כעת", ltr(String(seatsFree))],
        ]) +
        button(`${config.siteUrl}/admin/stories/${story.id}`, "לניהול הערב"),
      footerNote: "הודעה פנימית לצוות PNIMA",
    }),
  };
}

const EVENT_TYPES: Record<string, string> = { birthday: "יום הולדת", company: "ערב חברה", launch: "השקה", other: "אחר" };

export function ownerInquiryEmail(inq: Inquiry) {
  return {
    template: "owner_inquiry",
    subject: `פנייה חדשה לאירוע פרטי · ${inq.name} · ${inq.guests} אורחים`,
    html: layout({
      preheader: `${EVENT_TYPES[inq.event_type]} · ${inq.preferred_date ?? "תאריך גמיש"}`,
      body:
        h1("פנייה חדשה לחמישי פרטי") +
        detailsTable([
          ["שם", esc(inq.name)],
          ["טלפון", ltr(formatPhoneLocal(inq.phone))],
          ["אימייל", ltr(inq.email)],
          ["תאריך מועדף", inq.preferred_date ? esc(formatDateLong(inq.preferred_date)) : "גמיש"],
          ["אורחים", ltr(String(inq.guests))],
          ["סוג האירוע", esc(EVENT_TYPES[inq.event_type])],
          ["הודעה", esc(inq.message || "—")],
        ]) +
        button(`${config.siteUrl}/admin/inquiries`, "לכל הפניות"),
      footerNote: "הודעה פנימית לצוות PNIMA",
    }),
  };
}

export function adminLoginEmail(url: string) {
  return {
    template: "admin_login",
    subject: "כניסה לניהול PNIMA",
    html: layout({
      preheader: "הקישור בתוקף ל-15 דקות",
      body: h1("כניסה לניהול") + p("לחצו כדי להיכנס. הקישור בתוקף ל-15 דקות ולשימוש אחד.") + button(url, "כניסה"),
      footerNote: "אם לא ביקשתם להיכנס, אפשר להתעלם מההודעה.",
    }),
  };
}

/** Footer for any future marketing email: unsubscribe is mandatory. */
export function marketingFooter(unsubscribeToken: string) {
  return `הודעה זו נשלחה כי ביקשתם לשמוע על ערבים חדשים. <a href="${config.siteUrl}/unsubscribe?token=${esc(unsubscribeToken)}" style="color:${C.gold}">להסרה מהרשימה</a>`;
}
