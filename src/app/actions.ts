"use server";

import { redirect } from "next/navigation";
import { db, tx } from "@/lib/db";
import { getSeats, register } from "@/lib/booking";
import { config } from "@/lib/config";
import { sendEmail } from "@/lib/email/send";
import {
  existingBookingEmail,
  ownerInquiryEmail,
  ownerRegistrationEmail,
  registrationReceivedEmail,
  waitlistAddedEmail,
} from "@/lib/email/templates";
import { isBot, rateLimit } from "@/lib/rate-limit";
import { notifyExpired } from "@/lib/stories";
import type { Inquiry } from "@/lib/types";
import {
  CONSENT_MARKETING_TEXT,
  CONSENT_TERMS_TEXT,
  type FieldErrors,
  fieldErrors,
  formToObject,
  inquirySchema,
  registrationSchema,
  subscriberSchema,
} from "@/lib/validation";

export type FormState =
  | { status: "idle" }
  | { status: "error"; message?: string; errors: FieldErrors; values?: Record<string, string> }
  | { status: "waitlisted"; position: number; partySize: number }
  | { status: "existing"; message: string }
  | { status: "ok"; message?: string };

const tooMany = (values: Record<string, string>): FormState => ({
  status: "error",
  message: "התקבלו הרבה בקשות מהחיבור הזה. נסו שוב בעוד כמה דקות.",
  errors: {},
  values,
});

function consentText(marketing: boolean) {
  return marketing ? `${CONSENT_TERMS_TEXT} | ${CONSENT_MARKETING_TEXT}` : CONSENT_TERMS_TEXT;
}

// ───────────────────────── story registration ─────────────────────────

export async function registerAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = formToObject(fd);
  if (isBot(fd)) return { status: "waitlisted", position: 0, partySize: 0 }; // silently drop bots
  const parsed = registrationSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  if (!(await rateLimit("register", 8))) return tooMany(values);

  const d = parsed.data;
  const now = new Date();
  const { result, expired } = await register(
    tx,
    d.slug,
    {
      name: d.name,
      phone: d.phone,
      email: d.email,
      partySize: d.partySize,
      dietaryNotes: d.dietaryNotes,
      consentTerms: d.consentTerms,
      consentMarketing: d.consentMarketing,
      consentText: consentText(d.consentMarketing),
    },
    now,
  );
  if (expired.length) await notifyExpired(expired);

  switch (result.kind) {
    case "held": {
      const seats = await getSeats(db, result.story, now);
      await sendEmail({ to: result.registration.email, ...registrationReceivedEmail(result.story, result.registration) });
      await sendEmail({
        to: config.ownerNotifyEmails,
        ...ownerRegistrationEmail(result.story, "held", result.registration, seats.free),
      });
      redirect(`/booking/${result.registration.token}?new=1`);
    }
    case "waitlisted": {
      const seats = await getSeats(db, result.story, now);
      await sendEmail({ to: result.entry.email, ...waitlistAddedEmail(result.story, result.entry, result.position) });
      await sendEmail({ to: config.ownerNotifyEmails, ...ownerRegistrationEmail(result.story, "waitlisted", result.entry, seats.free) });
      return { status: "waitlisted", position: result.position, partySize: result.entry.party_size };
    }
    case "existing_registration": {
      // Never reveal booking details on screen to whoever typed a phone number: resend to the email on file.
      await sendEmail({ to: result.registration.email, ...existingBookingEmail(result.story, result.registration) });
      const status = result.registration.status === "paid" ? "מאושרת" : "ממתינה לתשלום";
      return {
        status: "existing",
        message: `כבר קיימת הרשמה לערב הזה עם מספר הטלפון הזה (${status}). שלחנו שוב את הפרטים לכתובת האימייל שנרשמה.`,
      };
    }
    case "existing_waitlist":
      return {
        status: "existing",
        message: `המספר הזה כבר נמצא ברשימת ההמתנה לערב (מקום ${result.position} בתור). נעדכן אם יתפנה מקום.`,
      };
    case "invalid_party":
      return { status: "error", errors: { partySize: `אפשר לשמור עד ${result.max} מקומות בהרשמה אחת` }, values };
    case "unavailable":
      return {
        status: "error",
        errors: {},
        values,
        message:
          result.reason === "closed"
            ? "ההרשמה לערב הזה נסגרה. אפשר לכתוב לנו בוואטסאפ ונבדוק."
            : result.reason === "past"
              ? "הערב הזה כבר התקיים."
              : "הערב לא נמצא.",
      };
  }
}

// ───────────────────────── "tell me first" list ─────────────────────────

export async function subscribeAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = formToObject(fd);
  if (isBot(fd)) return { status: "ok" };
  const parsed = subscriberSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  if (!(await rateLimit("subscribe", 5))) return tooMany(values);
  const d = parsed.data;
  const now = new Date();
  await db.query(
    `insert into subscribers (name, phone, email, interest, consent_marketing, consent_marketing_at, consent_text, created_at, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$8)
     on conflict (phone) do update set
       name = excluded.name, email = excluded.email, interest = excluded.interest,
       consent_marketing = excluded.consent_marketing or subscribers.consent_marketing,
       consent_marketing_at = coalesce(excluded.consent_marketing_at, subscribers.consent_marketing_at),
       consent_text = excluded.consent_text,
       unsubscribed_at = case when excluded.consent_marketing then null else subscribers.unsubscribed_at end,
       updated_at = excluded.updated_at`,
    [d.name, d.phone, d.email, d.interest, d.consentMarketing, d.consentMarketing ? now : null, consentText(d.consentMarketing), now],
  );
  return { status: "ok" };
}

// ───────────────────────── private-event inquiry ─────────────────────────

export async function inquiryAction(_prev: FormState, fd: FormData): Promise<FormState> {
  const values = formToObject(fd);
  if (isBot(fd)) return { status: "ok" };
  const parsed = inquirySchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: fieldErrors(parsed.error), values };
  if (!(await rateLimit("inquiry", 4))) return tooMany(values);
  const d = parsed.data;
  const { rows } = await db.query<Inquiry>(
    `insert into inquiries (name, phone, email, preferred_date, guests, event_type, message, consent_terms_at)
     values ($1,$2,$3,$4,$5,$6,$7, now()) returning *`,
    [d.name, d.phone, d.email, d.preferredDate || null, d.guests, d.eventType, d.message || null],
  );
  await sendEmail({ to: config.ownerNotifyEmails, ...ownerInquiryEmail(rows[0]) });
  return { status: "ok" };
}
