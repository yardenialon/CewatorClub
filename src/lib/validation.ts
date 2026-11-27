import { z } from "zod";
import { normalizeIsraeliPhone } from "./phone";

/** Exact consent wording. Stored with every submission. */
export const CONSENT_TERMS_TEXT = "קראתי ואני מסכים/ה לתנאי השימוש ולמדיניות הפרטיות";
export const CONSENT_MARKETING_TEXT = "אשמח לקבל עדכונים על ערבים חדשים בוואטסאפ, ב-SMS ובאימייל";

const name = z
  .string()
  .trim()
  .min(2, "נא לכתוב שם מלא")
  .max(80, "השם ארוך מדי");

const phone = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizeIsraeliPhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "מספר הטלפון לא נראה תקין. לדוגמה: 050-1234567" });
      return z.NEVER;
    }
    return n;
  });

const email = z.string().trim().toLowerCase().pipe(z.email("כתובת האימייל לא נראית תקינה")).pipe(z.string().max(160));

const checkbox = z
  .union([z.literal("on"), z.literal("true"), z.literal("")])
  .optional()
  .transform((v) => v === "on" || v === "true");

const termsRequired = checkbox.refine((v) => v, "כדי להמשיך יש לאשר את תנאי השימוש ומדיניות הפרטיות");

export const registrationSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name,
  phone,
  email,
  partySize: z.coerce.number().int().min(1, "בחרו כמה מקומות לשמור").max(12),
  dietaryNotes: z.string().trim().max(400, "עד 400 תווים").optional().default(""),
  consentTerms: termsRequired,
  consentMarketing: checkbox,
});

export const subscriberSchema = z.object({
  name,
  phone,
  email,
  interest: z.enum(["sunday", "thursday", "both"], { message: "בחרו מה מעניין אתכם" }),
  consentTerms: termsRequired,
  consentMarketing: checkbox,
});

export const inquirySchema = z.object({
  name,
  phone,
  email,
  preferredDate: z
    .string()
    .trim()
    .optional()
    .default("")
    .refine((v) => !v || (/^\d{4}-\d{2}-\d{2}$/.test(v) && new Date(`${v}T12:00:00Z`).getUTCDay() === 4), "בחרו יום חמישי"),
  guests: z.coerce.number({ message: "כמה אורחים?" }).int().min(30, "מינימום 30 אורחים").max(45, "עד 45 אורחים"),
  eventType: z.enum(["birthday", "company", "launch", "other"], { message: "בחרו את סוג האירוע" }),
  message: z.string().trim().max(1500, "עד 1500 תווים").optional().default(""),
  consentTerms: termsRequired,
});

export type FieldErrors = Record<string, string>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function formToObject(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string") out[k] = v;
  return out;
}
