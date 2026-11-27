/**
 * Booking engine: availability, holds, waitlist.
 *
 * Race safety: every write that can change seat usage first takes a row lock
 * on the story (`select … for update`). All seat math for that story then runs
 * serialised inside one transaction, so two people can never both take the
 * last seats. The partial unique index on (story_id, phone) is a second guard.
 *
 * This module is framework-free (no Next imports) so it can be unit tested
 * against a real Postgres. "now" is always injected.
 */
import { randomBytes, randomInt } from "node:crypto";
import type {
  Queryable,
  Registration,
  Seats,
  Story,
  StoryState,
  TxRunner,
  WaitlistEntry,
} from "./types";

export const STORY_SELECT = `
  s.*,
  coalesce(s.registration_cutoff, ((s.date + time '12:00') at time zone 'Asia/Jerusalem')) as cutoff_at,
  ((s.date + s.start_time) at time zone 'Asia/Jerusalem') as starts_at
`;

// ───────────────────────── reads ─────────────────────────

export async function getStoryBySlug(db: Queryable, slug: string, lock = false): Promise<Story | null> {
  const { rows } = await db.query<Story>(
    `select ${STORY_SELECT} from stories s where s.slug = $1 ${lock ? "for update of s" : ""}`,
    [slug],
  );
  return rows[0] ?? null;
}

export async function getStoryById(db: Queryable, id: string, lock = false): Promise<Story | null> {
  const { rows } = await db.query<Story>(
    `select ${STORY_SELECT} from stories s where s.id = $1 ${lock ? "for update of s" : ""}`,
    [id],
  );
  return rows[0] ?? null;
}

/** Marks overdue holds as expired. Returns the rows that changed (each exactly once). */
export async function expireHolds(db: Queryable, now: Date, storyId?: string): Promise<Registration[]> {
  const { rows } = await db.query<Registration>(
    `update registrations set status = 'expired', updated_at = $1
      where status = 'held' and hold_expires_at <= $1 ${storyId ? "and story_id = $2" : ""}
      returning *`,
    storyId ? [now, storyId] : [now],
  );
  return rows;
}

export async function getSeats(db: Queryable, story: Pick<Story, "id" | "capacity">, now: Date): Promise<Seats> {
  const { rows } = await db.query<{ paid: number; held: number; waiting: number }>(
    `select
       coalesce(sum(party_size) filter (where status = 'paid'), 0) as paid,
       coalesce(sum(party_size) filter (where status = 'held' and hold_expires_at > $2), 0) as held,
       (select count(*) from waitlist_entries w where w.story_id = $1 and w.status = 'waiting') as waiting
     from registrations where story_id = $1`,
    [story.id, now],
  );
  const { paid, held, waiting } = rows[0];
  const taken = Number(paid) + Number(held);
  return {
    capacity: story.capacity,
    paid: Number(paid),
    held: Number(held),
    taken,
    free: Math.max(0, story.capacity - taken),
    waiting: Number(waiting),
  };
}

export function storyState(story: Pick<Story, "cutoff_at" | "starts_at">, seats: Seats, now: Date): StoryState {
  if (now >= new Date(story.starts_at)) return "past";
  if (now >= new Date(story.cutoff_at)) return "closed";
  if (seats.free <= 0) return "full";
  return "open";
}

export async function waitlistPosition(db: Queryable, entry: Pick<WaitlistEntry, "story_id" | "created_at" | "id">) {
  const { rows } = await db.query<{ pos: number }>(
    `select count(*) as pos from waitlist_entries
      where story_id = $1 and status = 'waiting' and (created_at, id) <= ($2, $3)`,
    [entry.story_id, entry.created_at, entry.id],
  );
  return Number(rows[0].pos);
}

// ───────────────────────── helpers ─────────────────────────

function holdExpiry(story: Story, now: Date, hours = story.hold_hours): Date {
  const byHours = new Date(now.getTime() + hours * 3600_000);
  // Never hold past the start of the evening.
  const start = new Date(story.starts_at);
  return byHours < start ? byHours : start;
}

async function newReference(db: Queryable, story: Story): Promise<string> {
  const prefix = `P${String(story.number).padStart(2, "0")}-`;
  for (let i = 0; i < 20; i++) {
    const ref = prefix + String(randomInt(1000, 10000));
    const { rows } = await db.query(`select 1 from registrations where reference = $1`, [ref]);
    if (rows.length === 0) return ref;
  }
  return prefix + randomBytes(3).toString("hex").toUpperCase();
}

export function newToken(): string {
  return randomBytes(18).toString("base64url");
}

async function insertRegistration(
  db: Queryable,
  story: Story,
  p: PersonInput & { status: "held" | "paid"; source: Registration["source"]; holdExpiresAt: Date | null; now: Date },
): Promise<Registration> {
  const reference = await newReference(db, story);
  const { rows } = await db.query<Registration>(
    `insert into registrations
       (story_id, reference, token, name, phone, email, party_size, dietary_notes, status,
        hold_expires_at, paid_at, source, consent_terms_at, consent_marketing, consent_marketing_at,
        consent_text, admin_note, created_at, updated_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$18)
     returning *`,
    [
      story.id,
      reference,
      newToken(),
      p.name,
      p.phone,
      p.email,
      p.partySize,
      p.dietaryNotes || null,
      p.status,
      p.holdExpiresAt,
      p.status === "paid" ? p.now : null,
      p.source,
      p.consentTerms ? p.now : null,
      p.consentMarketing,
      p.consentMarketing ? p.now : null,
      p.consentText ?? null,
      p.adminNote ?? null,
      p.now,
    ],
  );
  return rows[0];
}

// ───────────────────────── public registration ─────────────────────────

export interface PersonInput {
  name: string;
  phone: string; // normalised +972
  email: string;
  partySize: number;
  dietaryNotes?: string | null;
  consentTerms: boolean;
  consentMarketing: boolean;
  consentText?: string;
  adminNote?: string | null;
}

export type RegisterResult =
  | { kind: "held"; story: Story; registration: Registration }
  | { kind: "waitlisted"; story: Story; entry: WaitlistEntry; position: number }
  | { kind: "existing_registration"; story: Story; registration: Registration }
  | { kind: "existing_waitlist"; story: Story; entry: WaitlistEntry; position: number }
  | { kind: "unavailable"; reason: "not_found" | "closed" | "past" }
  | { kind: "invalid_party"; max: number };

export async function register(
  runTx: TxRunner,
  slug: string,
  input: PersonInput,
  now: Date,
): Promise<{ result: RegisterResult; expired: Registration[] }> {
  return runTx(async (db) => {
    const story = await getStoryBySlug(db, slug, true);
    if (!story || story.visibility === "draft") return { result: { kind: "unavailable", reason: "not_found" }, expired: [] };

    const expired = await expireHolds(db, now, story.id);

    // Existing booking for this phone? Show its status instead of a duplicate.
    const existing = await db.query<Registration>(
      `select * from registrations where story_id = $1 and phone = $2 and status in ('held','paid') limit 1`,
      [story.id, input.phone],
    );
    if (existing.rows[0]) return { result: { kind: "existing_registration", story, registration: existing.rows[0] }, expired };

    const existingWait = await db.query<WaitlistEntry>(
      `select * from waitlist_entries where story_id = $1 and phone = $2 and status in ('waiting','offered') limit 1`,
      [story.id, input.phone],
    );
    if (existingWait.rows[0]) {
      const entry = existingWait.rows[0];
      return { result: { kind: "existing_waitlist", story, entry, position: await waitlistPosition(db, entry) }, expired };
    }

    if (!Number.isInteger(input.partySize) || input.partySize < 1 || input.partySize > story.max_party_size) {
      return { result: { kind: "invalid_party", max: story.max_party_size }, expired };
    }

    const seats = await getSeats(db, story, now);
    const state = storyState(story, seats, now);
    if (state === "past" || state === "closed") return { result: { kind: "unavailable", reason: state }, expired };

    if (seats.taken + input.partySize <= story.capacity) {
      const registration = await insertRegistration(db, story, {
        ...input,
        status: "held",
        source: "web",
        holdExpiresAt: holdExpiry(story, now),
        now,
      });
      return { result: { kind: "held", story, registration }, expired };
    }

    // Not enough seats for the whole party: never seat partially → waitlist.
    const { rows } = await db.query<WaitlistEntry>(
      `insert into waitlist_entries
         (story_id, name, phone, email, party_size, dietary_notes, consent_terms_at,
          consent_marketing, consent_marketing_at, consent_text, created_at, updated_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$11) returning *`,
      [
        story.id,
        input.name,
        input.phone,
        input.email,
        input.partySize,
        input.dietaryNotes || null,
        input.consentTerms ? now : null,
        input.consentMarketing,
        input.consentMarketing ? now : null,
        input.consentText ?? null,
        now,
      ],
    );
    const entry = rows[0];
    return { result: { kind: "waitlisted", story, entry, position: await waitlistPosition(db, entry) }, expired };
  });
}

// ───────────────────────── admin operations ─────────────────────────

export class BookingError extends Error {
  constructor(
    public code: "not_found" | "bad_status" | "no_seats" | "duplicate_phone",
    message: string,
  ) {
    super(message);
  }
}

async function lockRegistration(db: Queryable, id: string) {
  const { rows } = await db.query<Registration>(`select * from registrations where id = $1`, [id]);
  const reg = rows[0];
  if (!reg) throw new BookingError("not_found", "ההרשמה לא נמצאה");
  const story = (await getStoryById(db, reg.story_id, true))!;
  // re-read after taking the story lock
  const fresh = (await db.query<Registration>(`select * from registrations where id = $1`, [id])).rows[0];
  return { story, reg: fresh };
}

/** Admin marks a registration as paid → seats confirmed. Late payments only if seats are still free. */
export async function markPaid(runTx: TxRunner, registrationId: string, now: Date) {
  return runTx(async (db) => {
    const { story, reg } = await lockRegistration(db, registrationId);
    const expired = await expireHolds(db, now, story.id);
    const current = expired.find((e) => e.id === reg.id) ?? reg;
    if (current.status === "paid") return { registration: current, story, expired };
    if (current.status === "cancelled") throw new BookingError("bad_status", "ההרשמה בוטלה");
    if (current.status === "expired" || (current.status === "held" && current.hold_expires_at && current.hold_expires_at <= now)) {
      const seats = await getSeats(db, story, now);
      if (seats.taken + current.party_size > story.capacity)
        throw new BookingError("no_seats", "ההחזקה פגה ואין מספיק מקומות פנויים כדי לאשר אותה");
      const dup = await db.query(
        `select 1 from registrations where story_id=$1 and phone=$2 and status in ('held','paid') and id <> $3`,
        [story.id, current.phone, current.id],
      );
      if (dup.rows.length) throw new BookingError("duplicate_phone", "קיימת הרשמה פעילה אחרת לאותו טלפון");
    }
    const { rows } = await db.query<Registration>(
      `update registrations set status='paid', paid_at=$2, hold_expires_at=null, updated_at=$2 where id=$1 returning *`,
      [current.id, now],
    );
    await db.query(
      `update waitlist_entries set status='converted', updated_at=$2 where registration_id=$1 and status='offered'`,
      [current.id, now],
    );
    return { registration: rows[0], story, expired };
  });
}

export async function cancelRegistration(runTx: TxRunner, registrationId: string, now: Date) {
  return runTx(async (db) => {
    const { story, reg } = await lockRegistration(db, registrationId);
    if (reg.status === "cancelled") return { registration: reg, story };
    const { rows } = await db.query<Registration>(
      `update registrations set status='cancelled', cancelled_at=$2, updated_at=$2 where id=$1 returning *`,
      [reg.id, now],
    );
    return { registration: rows[0], story };
  });
}

export async function extendHold(runTx: TxRunner, registrationId: string, hours: number, now: Date) {
  return runTx(async (db) => {
    const { story, reg } = await lockRegistration(db, registrationId);
    if (reg.status === "paid" || reg.status === "cancelled") throw new BookingError("bad_status", "אפשר להאריך רק החזקה");
    const stillActive = reg.status === "held" && reg.hold_expires_at && reg.hold_expires_at > now;
    if (!stillActive) {
      const seats = await getSeats(db, story, now);
      if (seats.taken + reg.party_size > story.capacity)
        throw new BookingError("no_seats", "אין מספיק מקומות פנויים כדי לחדש את ההחזקה");
    }
    const base = stillActive ? new Date(reg.hold_expires_at!) : now;
    const until = holdExpiry(story, base, hours);
    const { rows } = await db.query<Registration>(
      `update registrations set status='held', hold_expires_at=$2, updated_at=$3 where id=$1 returning *`,
      [reg.id, until, now],
    );
    return { registration: rows[0], story };
  });
}

/** Admin adds a booking taken by phone. Respects capacity exactly like the public form. */
export async function addManualRegistration(
  runTx: TxRunner,
  storyId: string,
  input: PersonInput,
  opts: { paid: boolean },
  now: Date,
) {
  return runTx(async (db) => {
    const story = await getStoryById(db, storyId, true);
    if (!story) throw new BookingError("not_found", "הסיפור לא נמצא");
    await expireHolds(db, now, story.id);
    const dup = await db.query(
      `select 1 from registrations where story_id=$1 and phone=$2 and status in ('held','paid')`,
      [story.id, input.phone],
    );
    if (dup.rows.length) throw new BookingError("duplicate_phone", "כבר קיימת הרשמה פעילה לטלפון הזה");
    const seats = await getSeats(db, story, now);
    if (seats.taken + input.partySize > story.capacity)
      throw new BookingError("no_seats", `נשארו ${seats.free} מקומות בלבד`);
    const registration = await insertRegistration(db, story, {
      ...input,
      status: opts.paid ? "paid" : "held",
      source: "admin",
      holdExpiresAt: opts.paid ? null : holdExpiry(story, now),
      now,
    });
    return { registration, story };
  });
}

/** Offer a seat to a waitlist entry: converts it into a held registration. */
export async function offerSeat(runTx: TxRunner, entryId: string, now: Date) {
  return runTx(async (db) => {
    const found = (await db.query<WaitlistEntry>(`select * from waitlist_entries where id=$1`, [entryId])).rows[0];
    if (!found) throw new BookingError("not_found", "הרשומה לא נמצאה");
    const story = (await getStoryById(db, found.story_id, true))!;
    const entry = (await db.query<WaitlistEntry>(`select * from waitlist_entries where id=$1`, [entryId])).rows[0];
    if (entry.status !== "waiting") throw new BookingError("bad_status", "הרשומה כבר טופלה");
    const expired = await expireHolds(db, now, story.id);
    const seats = await getSeats(db, story, now);
    if (seats.taken + entry.party_size > story.capacity)
      throw new BookingError("no_seats", `פנויים ${seats.free} מקומות והקבוצה מונה ${entry.party_size}`);
    const dup = await db.query(
      `select 1 from registrations where story_id=$1 and phone=$2 and status in ('held','paid')`,
      [story.id, entry.phone],
    );
    if (dup.rows.length) throw new BookingError("duplicate_phone", "לטלפון הזה כבר יש הרשמה פעילה");
    const consent = (
      await db.query<{ consent_terms_at: Date | null; consent_marketing: boolean; consent_text: string | null }>(
        `select consent_terms_at, consent_marketing, consent_text from waitlist_entries where id=$1`,
        [entry.id],
      )
    ).rows[0];
    const registration = await insertRegistration(db, story, {
      name: entry.name,
      phone: entry.phone,
      email: entry.email,
      partySize: entry.party_size,
      dietaryNotes: entry.dietary_notes,
      consentTerms: !!consent.consent_terms_at,
      consentMarketing: consent.consent_marketing,
      consentText: consent.consent_text ?? undefined,
      status: "held",
      source: "waitlist",
      holdExpiresAt: holdExpiry(story, now),
      now,
    });
    await db.query(
      `update waitlist_entries set status='offered', registration_id=$2, updated_at=$3 where id=$1`,
      [entry.id, registration.id, now],
    );
    return { registration, story, entry, expired };
  });
}

export async function removeWaitlistEntry(db: Queryable, entryId: string, now: Date) {
  await db.query(`update waitlist_entries set status='removed', updated_at=$2 where id=$1 and status in ('waiting','offered')`, [
    entryId,
    now,
  ]);
}
