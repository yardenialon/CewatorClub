"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { audit, endSession, requireAdmin } from "@/lib/admin-auth";
import {
  addManualRegistration,
  BookingError,
  cancelRegistration,
  extendHold,
  getSeats,
  getStoryById,
  offerSeat,
  removeWaitlistEntry,
} from "@/lib/booking";
import { db, tx } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import { paymentConfirmedEmail, registrationReceivedEmail, seatOfferedEmail } from "@/lib/email/templates";
import { confirmPayment } from "@/lib/payments";
import { normalizeIsraeliPhone } from "@/lib/phone";
import { notifyExpired } from "@/lib/stories";
import type { MenuSection, Registration } from "@/lib/types";

const back = (storyId: string, msg?: string, tone: "ok" | "err" = "ok"): never =>
  redirect(`/admin/stories/${storyId}${msg ? `?${tone}=${encodeURIComponent(msg)}` : ""}`);

function errMsg(e: unknown) {
  if (e instanceof BookingError) return e.message;
  console.error(e);
  return "משהו השתבש. נסו שוב.";
}

async function storyIdOfRegistration(id: string) {
  const { rows } = await db.query<{ story_id: string }>(`select story_id from registrations where id=$1`, [id]);
  return rows[0]?.story_id;
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

// ───────────────────────── registrations ─────────────────────────

export async function markPaidAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const storyId = await storyIdOfRegistration(id);
  if (!storyId) redirect("/admin");
  let reg: Registration;
  try {
    const res = await confirmPayment(id);
    reg = res.registration;
    if (res.expired.length) await notifyExpired(res.expired.filter((r) => r.id !== id));
    if (reg.email) await sendEmail({ to: reg.email, ...paymentConfirmedEmail(res.story, reg) });
    await audit(actor, "mark_paid", "registration", id);
  } catch (e) {
    back(storyId, errMsg(e), "err");
  }
  revalidatePath(`/admin/stories/${storyId}`);
  back(storyId, `התשלום של ${reg!.name} סומן`);
}

export async function cancelAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const storyId = (await storyIdOfRegistration(id))!;
  try {
    await cancelRegistration(tx, id, new Date());
    await audit(actor, "cancel", "registration", id);
  } catch (e) {
    back(storyId, errMsg(e), "err");
  }
  back(storyId, "ההרשמה בוטלה והמקומות שוחררו");
}

export async function extendHoldAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const hours = Math.min(168, Math.max(1, Number(fd.get("hours") ?? 24)));
  const storyId = (await storyIdOfRegistration(id))!;
  try {
    await extendHold(tx, id, hours, new Date());
    await audit(actor, "extend_hold", "registration", id, { hours });
  } catch (e) {
    back(storyId, errMsg(e), "err");
  }
  back(storyId, `ההחזקה הוארכה ב-${hours} שעות`);
}

export async function toggleArrivedAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const { rows } = await db.query<{ story_id: string }>(
    `update registrations set arrived_at = case when arrived_at is null then now() else null end, updated_at = now()
      where id = $1 returning story_id`,
    [id],
  );
  if (rows[0]) revalidatePath(`/admin/stories/${rows[0].story_id}/door`);
}

export async function saveRegistrationNoteAction(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const note = String(fd.get("admin_note") ?? "").slice(0, 1000);
  const { rows } = await db.query<{ story_id: string }>(
    `update registrations set admin_note = nullif($2,''), updated_at = now() where id = $1 returning story_id`,
    [id, note],
  );
  back(rows[0].story_id, "ההערה נשמרה");
}

const manualSchema = z.object({
  storyId: z.uuid(),
  name: z.string().trim().min(2, "שם חסר"),
  phone: z.string().trim(),
  email: z.union([z.literal(""), z.email("אימייל לא תקין")]),
  partySize: z.coerce.number().int().min(1).max(12),
  dietaryNotes: z.string().trim().max(400).optional().default(""),
  paid: z.string().optional(),
  adminNote: z.string().trim().max(1000).optional().default(""),
});

export async function manualRegistrationAction(fd: FormData) {
  const actor = await requireAdmin();
  const parsed = manualSchema.safeParse(Object.fromEntries(fd));
  const storyId = String(fd.get("storyId"));
  if (!parsed.success) back(storyId, parsed.error.issues[0]?.message ?? "פרטים חסרים", "err");
  const d = parsed.data!;
  const phone = normalizeIsraeliPhone(d.phone);
  if (!phone) back(storyId, "מספר הטלפון לא תקין", "err");
  try {
    const { registration, story } = await addManualRegistration(
      tx,
      storyId,
      {
        name: d.name,
        phone: phone!,
        email: d.email,
        partySize: d.partySize,
        dietaryNotes: d.dietaryNotes,
        consentTerms: false,
        consentMarketing: false,
        adminNote: d.adminNote || "נרשם טלפונית",
      },
      { paid: d.paid === "on" },
      new Date(),
    );
    if (registration.email) {
      const mail = registration.status === "paid" ? paymentConfirmedEmail(story, registration) : registrationReceivedEmail(story, registration);
      await sendEmail({ to: registration.email, ...mail });
    }
    await audit(actor, "manual_registration", "registration", registration.id);
  } catch (e) {
    back(storyId, errMsg(e), "err");
  }
  back(storyId, `${d.name} נוסף/ה לרשימה`);
}

// ───────────────────────── waitlist ─────────────────────────

export async function offerSeatAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const storyId = String(fd.get("storyId"));
  try {
    const res = await offerSeat(tx, id, new Date());
    if (res.expired.length) await notifyExpired(res.expired);
    await sendEmail({ to: res.registration.email, ...seatOfferedEmail(res.story, res.registration) });
    await audit(actor, "offer_seat", "waitlist_entry", id, { registration: res.registration.id });
  } catch (e) {
    back(storyId, errMsg(e), "err");
  }
  back(storyId, "נשלחה הצעה עם פרטי תשלום");
}

export async function removeWaitlistAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const storyId = String(fd.get("storyId"));
  await removeWaitlistEntry(db, id, new Date());
  await audit(actor, "remove_waitlist", "waitlist_entry", id);
  back(storyId, "הוסר/ה מרשימת ההמתנה");
}

// ───────────────────────── stories ─────────────────────────

export type StoryFormState = { status: "idle" } | { status: "error"; message: string; errors: Record<string, string> };

const menuSchema = z.array(
  z.object({ title: z.string().trim().min(1), dishes: z.array(z.string().trim().min(1)), boxed: z.boolean().optional() }),
);

const storySchema = z.object({
  id: z.string().optional(),
  number: z.coerce.number().int().min(0, "מספר לא תקין").max(999),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "באנגלית קטנה, ספרות ומקפים בלבד"),
  title: z.string().trim().min(1, "חובה"),
  guest_name: z.string().trim().optional().default(""),
  category_label: z.string().trim().min(1, "חובה"),
  teaser: z.string().trim().optional().default(""),
  subtitle: z.string().trim().optional().default(""),
  description: z.string().trim().optional().default(""),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "תאריך חסר"),
  doors_time: z.string().regex(/^\d{2}:\d{2}/, "שעה חסרה"),
  start_time: z.string().regex(/^\d{2}:\d{2}/, "שעה חסרה"),
  day_type: z.enum(["sunday", "thursday"]),
  capacity: z.coerce.number().int().min(1).max(200),
  price_ils: z.coerce.number().int().min(0),
  max_party_size: z.coerce.number().int().min(1).max(12),
  hold_hours: z.coerce.number().int().min(1).max(168),
  registration_cutoff: z.string().optional().default(""),
  included: z.string().optional().default(""),
  menu: z.string().default("[]"),
  menu_subtitle: z.string().trim().optional().default(""),
  menu_note: z.string().trim().optional().default(""),
  illustration: z.string().default("table"),
  image: z.union([z.literal(""), z.string().trim().regex(/^(https:\/\/|\/)[^\s]+$/, "קישור לא תקין")]).optional().default(""),
  image_position: z.string().regex(/^\d{1,3}% \d{1,3}%$/).default("50% 30%"),
  image_alt: z.string().trim().max(200).optional().default(""),
  menu_images: z.string().optional().default(""),
  payment_url: z.union([z.literal(""), z.url("קישור לא תקין")]).optional().default(""),
  payment_note: z.string().trim().optional().default(""),
  visibility: z.enum(["draft", "invite_only", "public"]),
  show_address: z.string().optional(),
});

export async function saveStoryAction(_prev: StoryFormState, fd: FormData): Promise<StoryFormState> {
  const actor = await requireAdmin();
  const parsed = storySchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= i.message;
    return { status: "error", message: "יש שדות שצריך לתקן", errors };
  }
  const d = parsed.data;
  let menu: MenuSection[];
  try {
    menu = menuSchema.parse(JSON.parse(d.menu));
  } catch {
    return { status: "error", message: "התפריט לא תקין", errors: { menu: "בדקו שלכל קבוצה יש כותרת" } };
  }
  const menuImages = d.menu_images
    .split("\n")
    .map((u) => u.trim())
    .filter((u) => /^(https:\/\/|\/)\S+(\s*\|\s*.+)?$/.test(u))
    .slice(0, 4);
  const included = d.included
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const values = [
    d.number, d.slug, d.title, d.guest_name || null, d.category_label, d.teaser || null, d.subtitle || null, d.description,
    d.date, d.doors_time, d.start_time, d.day_type, d.capacity, d.price_ils, d.max_party_size, d.hold_hours,
    d.registration_cutoff || null, JSON.stringify(included), JSON.stringify(menu), d.menu_subtitle || null, d.menu_note || null,
    d.illustration, d.image || null, d.payment_url || null, d.payment_note || null, d.visibility, d.show_address === "on",
    d.image_position, d.image_alt || null, JSON.stringify(menuImages),
  ];
  let id = d.id;
  try {
    if (id) {
      const story = await getStoryById(db, id);
      if (!story) return { status: "error", message: "הסיפור לא נמצא", errors: {} };
      const seats = await getSeats(db, story, new Date());
      if (d.capacity < seats.taken)
        return {
          status: "error",
          message: `כבר תפוסים ${seats.taken} מקומות. אי אפשר להוריד את הקיבולת מתחת לזה.`,
          errors: { capacity: `מינימום ${seats.taken}` },
        };
      await db.query(
        `update stories set number=$1, slug=$2, title=$3, guest_name=$4, category_label=$5, teaser=$6, subtitle=$7, description=$8,
           date=$9, doors_time=$10, start_time=$11, day_type=$12, capacity=$13, price_ils=$14, max_party_size=$15, hold_hours=$16,
           registration_cutoff=($17::timestamp at time zone 'Asia/Jerusalem'), included=$18, menu=$19, menu_subtitle=$20, menu_note=$21,
           illustration=$22, image=$23, payment_url=$24, payment_note=$25, visibility=$26, show_address=$27,
           image_position=$28, image_alt=$29, menu_images=$30, updated_at=now()
         where id=$31`,
        [...values, id],
      );
      await audit(actor, "update_story", "story", id);
    } else {
      const { rows } = await db.query<{ id: string }>(
        `insert into stories (number, slug, title, guest_name, category_label, teaser, subtitle, description, date, doors_time,
           start_time, day_type, capacity, price_ils, max_party_size, hold_hours, registration_cutoff, included, menu, menu_subtitle,
           menu_note, illustration, image, payment_url, payment_note, visibility, show_address, image_position, image_alt, menu_images)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,($17::timestamp at time zone 'Asia/Jerusalem'),$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30)
         returning id`,
        values,
      );
      id = rows[0].id;
      await audit(actor, "create_story", "story", id);
    }
  } catch (e) {
    const msg = String(e);
    if (msg.includes("stories_slug_key")) return { status: "error", message: "הכתובת (slug) כבר בשימוש", errors: { slug: "כבר בשימוש" } };
    if (msg.includes("stories_number_key")) return { status: "error", message: "מספר הסיפור כבר בשימוש", errors: { number: "כבר בשימוש" } };
    console.error(e);
    return { status: "error", message: "השמירה נכשלה", errors: {} };
  }
  revalidatePath("/", "layout");
  redirect(`/admin/stories/${id}?ok=${encodeURIComponent("הסיפור נשמר")}`);
}

export async function duplicateStoryAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const { rows } = await db.query<{ id: string }>(
    `insert into stories (number, slug, title, guest_name, category_label, teaser, subtitle, description, date, doors_time, start_time,
       day_type, capacity, price_ils, max_party_size, hold_hours, included, menu, menu_subtitle, menu_note, illustration, image,
       payment_url, payment_note, visibility, show_address, image_position, image_alt, menu_images)
     select (select coalesce(max(number),0)+1 from stories), slug || '-' || substr(md5(random()::text),1,4), title, guest_name,
       category_label, teaser, subtitle, description, date + 7, doors_time, start_time, day_type, capacity, price_ils, max_party_size,
       hold_hours, included, menu, menu_subtitle, menu_note, illustration, image, payment_url, payment_note, 'draft', show_address,
       image_position, image_alt, menu_images
     from stories where id = $1 returning id`,
    [id],
  );
  await audit(actor, "duplicate_story", "story", rows[0].id, { from: id });
  redirect(`/admin/stories/${rows[0].id}/edit?ok=${encodeURIComponent("נוצר עותק כטיוטה. עדכנו מספר, תאריך וכתובת.")}`);
}

export async function setVisibilityAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const visibility = z.enum(["draft", "invite_only", "public"]).parse(fd.get("visibility"));
  await db.query(`update stories set visibility=$2, updated_at=now() where id=$1`, [id, visibility]);
  await audit(actor, "set_visibility", "story", id, { visibility });
  revalidatePath("/", "layout");
  back(id, { draft: "הסיפור הוסתר (טיוטה)", invite_only: "הסיפור זמין בקישור בלבד", public: "הסיפור פורסם" }[visibility]);
}

// ───────────────────────── inquiries ─────────────────────────

export async function updateInquiryAction(fd: FormData) {
  const actor = await requireAdmin();
  const id = String(fd.get("id"));
  const status = z.enum(["new", "in_progress", "booked", "declined"]).parse(fd.get("status"));
  const note = String(fd.get("admin_note") ?? "").slice(0, 2000);
  await db.query(`update inquiries set status=$2, admin_note=nullif($3,''), updated_at=now() where id=$1`, [id, status, note]);
  await audit(actor, "update_inquiry", "inquiry", id, { status });
  revalidatePath("/admin/inquiries");
}
