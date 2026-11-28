import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Pool, types } from "pg";
import { migrate } from "../scripts/migrate";
import {
  addManualRegistration,
  BookingError,
  cancelRegistration,
  expireHolds,
  getSeats,
  getStoryBySlug,
  markPaid,
  offerSeat,
  register,
  type PersonInput,
} from "../src/lib/booking";
import type { Queryable, TxRunner } from "../src/lib/types";

types.setTypeParser(1082, (v) => v);
types.setTypeParser(20, (v) => parseInt(v, 10));

const URL = process.env.TEST_DATABASE_URL ?? "postgres://pnima:pnima@localhost:5432/pnima_test";
const pool = new Pool({ connectionString: URL, max: 20 });
const db: Queryable = { query: (t, p) => pool.query(t, p as unknown[]) as never };
const runTx: TxRunner = async (fn) => {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const r = await fn(c as unknown as Queryable);
    await c.query("commit");
    return r;
  } catch (e) {
    await c.query("rollback");
    throw e;
  } finally {
    c.release();
  }
};

// Story on 2027-01-03 (Sunday). Doors 19:30, start 20:15 Israel time (UTC+2 in winter).
const NOW = new Date("2026-12-28T10:00:00Z");
const SLUG = "test-story";

let phoneSeq = 0;
function person(partySize: number, overrides: Partial<PersonInput> = {}): PersonInput {
  phoneSeq++;
  return {
    name: `אורח ${phoneSeq}`,
    phone: `+9725${String(10000000 + phoneSeq).slice(-8)}`,
    email: `guest${phoneSeq}@example.com`,
    partySize,
    consentTerms: true,
    consentMarketing: false,
    ...overrides,
  };
}

async function createStory(fields: Record<string, unknown> = {}) {
  const base = {
    number: 3,
    slug: SLUG,
    title: "סיפור בדיקה",
    category_label: "ערב בדיקה",
    date: "2027-01-03",
    day_type: "sunday",
    capacity: 10,
    price_ils: 300,
    max_party_size: 6,
    visibility: "public",
    ...fields,
  };
  const keys = Object.keys(base);
  await db.query(
    `insert into stories (${keys.join(",")}) values (${keys.map((_, i) => `$${i + 1}`).join(",")})`,
    Object.values(base),
  );
  return (await getStoryBySlug(db, base.slug as string))!;
}

beforeAll(async () => {
  await pool.query("drop schema public cascade; create schema public;");
  await migrate(URL, () => {});
});

beforeEach(async () => {
  await pool.query("truncate registrations, waitlist_entries, stories cascade");
});

afterAll(async () => {
  await pool.end();
});

describe("registration", () => {
  it("holds seats when there is room", async () => {
    await createStory();
    const { result } = await register(runTx, SLUG, person(2), NOW);
    expect(result.kind).toBe("held");
    if (result.kind !== "held") return;
    expect(result.registration.reference).toMatch(/^P03-\d{4}$/);
    expect(result.registration.hold_expires_at!.getTime()).toBe(NOW.getTime() + 24 * 3600_000);
    const seats = await getSeats(db, result.story, NOW);
    expect(seats).toMatchObject({ held: 2, paid: 0, free: 8 });
  });

  it("never overbooks when many people race for the last seats", async () => {
    const story = await createStory({ capacity: 10 });
    await register(runTx, SLUG, person(6), NOW); // 4 seats left
    // 12 parties of 2 hit the server at the same moment.
    const results = await Promise.all(Array.from({ length: 12 }, () => register(runTx, SLUG, person(2), NOW)));
    const held = results.filter((r) => r.result.kind === "held").length;
    const waitlisted = results.filter((r) => r.result.kind === "waitlisted").length;
    expect(held).toBe(2);
    expect(waitlisted).toBe(10);
    const seats = await getSeats(db, story, NOW);
    expect(seats.taken).toBe(10);
    expect(seats.waiting).toBe(10);
  });

  it("puts a party larger than the remaining seats on the waitlist, never partially seated", async () => {
    await createStory({ capacity: 10 });
    await register(runTx, SLUG, person(6), NOW);
    const { result } = await register(runTx, SLUG, person(5), NOW); // only 4 left
    expect(result.kind).toBe("waitlisted");
    if (result.kind === "waitlisted") {
      expect(result.entry.party_size).toBe(5);
      expect(result.position).toBe(1);
    }
    // a party of 4 still fits after that
    const next = await register(runTx, SLUG, person(4), NOW);
    expect(next.result.kind).toBe("held");
  });

  it("shows the existing status for a duplicate phone instead of creating another booking", async () => {
    await createStory();
    const p = person(2);
    const first = await register(runTx, SLUG, p, NOW);
    const second = await register(runTx, SLUG, { ...p, partySize: 3 }, NOW);
    expect(second.result.kind).toBe("existing_registration");
    if (first.result.kind === "held" && second.result.kind === "existing_registration") {
      expect(second.result.registration.id).toBe(first.result.registration.id);
    }
    const { rows } = await db.query<{ n: number }>(`select count(*) as n from registrations`);
    expect(rows[0].n).toBe(1);
  });

  it("duplicate phone on the waitlist returns the waitlist position", async () => {
    await createStory({ capacity: 2 });
    await register(runTx, SLUG, person(2), NOW);
    const p = person(2);
    await register(runTx, SLUG, p, NOW);
    const again = await register(runTx, SLUG, p, NOW);
    expect(again.result.kind).toBe("existing_waitlist");
  });

  it("rejects a party above the story's maximum", async () => {
    await createStory({ max_party_size: 4 });
    const { result } = await register(runTx, SLUG, person(5), NOW);
    expect(result).toEqual({ kind: "invalid_party", max: 4 });
  });

  it("does not accept registrations for drafts", async () => {
    await createStory({ visibility: "draft" });
    const { result } = await register(runTx, SLUG, person(2), NOW);
    expect(result).toEqual({ kind: "unavailable", reason: "not_found" });
  });
});

describe("hold expiry", () => {
  it("releases seats after the hold passes and reports each expiry once", async () => {
    const story = await createStory({ capacity: 4 });
    const a = await register(runTx, SLUG, person(4), NOW);
    expect(a.result.kind).toBe("held");

    const later = new Date(NOW.getTime() + 25 * 3600_000);
    // Seat math ignores the stale hold even before the lazy update runs.
    expect((await getSeats(db, story, later)).free).toBe(4);

    const b = await register(runTx, SLUG, person(4), later);
    expect(b.result.kind).toBe("held");
    expect(b.expired.map((r) => r.id)).toHaveLength(1);
    // Running the scheduled sweep afterwards finds nothing new.
    expect(await expireHolds(db, later)).toHaveLength(0);
  });

  it("caps a hold at the start of the evening", async () => {
    await createStory();
    const dayOf = new Date("2027-01-03T08:00:00Z"); // 10:00 Israel, before the 12:00 cutoff
    const { result } = await register(runTx, SLUG, person(2), dayOf);
    expect(result.kind).toBe("held");
    if (result.kind === "held") {
      expect(result.registration.hold_expires_at!.toISOString()).toBe("2027-01-03T18:15:00.000Z");
    }
  });

  it("a late payment is accepted only if the seats are still free", async () => {
    await createStory({ capacity: 4 });
    const a = await register(runTx, SLUG, person(4), NOW);
    const later = new Date(NOW.getTime() + 25 * 3600_000);
    await register(runTx, SLUG, person(4), later); // takes the released seats
    if (a.result.kind !== "held") throw new Error("expected hold");
    await expect(markPaid(runTx, a.result.registration.id, later)).rejects.toMatchObject({ code: "no_seats" });
  });
});

describe("cutoff", () => {
  it("closes registration at 12:00 Israel time on the day", async () => {
    await createStory();
    const before = new Date("2027-01-03T09:59:00Z"); // 11:59 Israel
    const after = new Date("2027-01-03T10:00:00Z"); // 12:00 Israel
    expect((await register(runTx, SLUG, person(1), before)).result.kind).toBe("held");
    expect((await register(runTx, SLUG, person(1), after)).result).toEqual({ kind: "unavailable", reason: "closed" });
  });

  it("respects a custom cutoff", async () => {
    await createStory({ registration_cutoff: "2027-01-01T20:00:00Z" });
    const { result } = await register(runTx, SLUG, person(1), new Date("2027-01-02T08:00:00Z"));
    expect(result).toEqual({ kind: "unavailable", reason: "closed" });
  });

  it("reports past evenings as past", async () => {
    await createStory();
    const { result } = await register(runTx, SLUG, person(1), new Date("2027-01-04T08:00:00Z"));
    expect(result).toEqual({ kind: "unavailable", reason: "past" });
  });
});

describe("admin operations", () => {
  it("mark paid confirms the seats and cancel releases them", async () => {
    const story = await createStory({ capacity: 6 });
    const r = await register(runTx, SLUG, person(3), NOW);
    if (r.result.kind !== "held") throw new Error("expected hold");
    const paid = await markPaid(runTx, r.result.registration.id, NOW);
    expect(paid.registration.status).toBe("paid");
    expect((await getSeats(db, story, NOW))).toMatchObject({ paid: 3, held: 0, free: 3 });
    await cancelRegistration(runTx, r.result.registration.id, NOW);
    expect((await getSeats(db, story, NOW)).free).toBe(6);
  });

  it("offer seat converts a waitlist entry only when the whole party fits", async () => {
    const story = await createStory({ capacity: 6 });
    const a = await register(runTx, SLUG, person(4), NOW);
    await register(runTx, SLUG, person(2), NOW);
    const big = await register(runTx, SLUG, person(5), NOW);
    const small = await register(runTx, SLUG, person(3), NOW);
    if (a.result.kind !== "held" || big.result.kind !== "waitlisted" || small.result.kind !== "waitlisted")
      throw new Error("setup");

    await cancelRegistration(runTx, a.result.registration.id, NOW); // 4 free
    await expect(offerSeat(runTx, big.result.entry.id, NOW)).rejects.toBeInstanceOf(BookingError);
    const offered = await offerSeat(runTx, small.result.entry.id, NOW);
    expect(offered.registration.status).toBe("held");
    expect(offered.registration.source).toBe("waitlist");
    expect((await getSeats(db, story, NOW)).free).toBe(1);

    await markPaid(runTx, offered.registration.id, NOW);
    const { rows } = await db.query<{ status: string }>(`select status from waitlist_entries where id=$1`, [
      small.result.entry.id,
    ]);
    expect(rows[0].status).toBe("converted");
  });

  it("manual registrations cannot exceed capacity", async () => {
    const story = await createStory({ capacity: 3 });
    await addManualRegistration(runTx, story.id, person(2), { paid: true }, NOW);
    await expect(addManualRegistration(runTx, story.id, person(2), { paid: false }, NOW)).rejects.toMatchObject({
      code: "no_seats",
    });
  });
});
