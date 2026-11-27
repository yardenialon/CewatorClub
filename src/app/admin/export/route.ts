import { NextResponse, type NextRequest } from "next/server";
import { currentAdmin } from "@/lib/admin-auth";
import { toCsv } from "@/lib/csv";
import { db } from "@/lib/db";
import { formatPhoneLocal } from "@/lib/phone";

export const dynamic = "force-dynamic";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

const iso = (d: Date | string | null) => (d ? new Date(d).toISOString() : "");

export async function GET(req: NextRequest) {
  if (!(await currentAdmin())) return NextResponse.redirect(new URL("/admin/login", req.url));
  const type = req.nextUrl.searchParams.get("type");
  const story = req.nextUrl.searchParams.get("story");
  const validStory = story && /^[0-9a-f-]{36}$/.test(story) ? story : null;
  let csv: string;
  let name: string;

  if (type === "registrations" && validStory) {
    const { rows } = await db.query<Row>(`select * from registrations where story_id = $1 order by created_at`, [validStory]);
    csv = toCsv(
      ["מספר הזמנה", "שם", "טלפון", "אימייל", "אורחים", "סטטוס", "תזונה", "החזקה עד", "שולם ב", "הגיע", "מקור", "הסכמה לעדכונים", "הערה", "נוצר"],
      rows.map((r) => [
        r.reference, r.name, formatPhoneLocal(r.phone), r.email, r.party_size, r.status, r.dietary_notes, iso(r.hold_expires_at),
        iso(r.paid_at), r.arrived_at ? "כן" : "", r.source, r.consent_marketing ? "כן" : "לא", r.admin_note, iso(r.created_at),
      ]),
    );
    name = `registrations-${validStory.slice(0, 8)}`;
  } else if (type === "waitlist" && validStory) {
    const { rows } = await db.query<Row>(`select * from waitlist_entries where story_id = $1 order by created_at`, [validStory]);
    csv = toCsv(
      ["שם", "טלפון", "אימייל", "אורחים", "סטטוס", "תזונה", "נוצר"],
      rows.map((r) => [r.name, formatPhoneLocal(r.phone), r.email, r.party_size, r.status, r.dietary_notes, iso(r.created_at)]),
    );
    name = `waitlist-${validStory.slice(0, 8)}`;
  } else if (type === "subscribers") {
    const interest = req.nextUrl.searchParams.get("interest");
    const f = ["sunday", "thursday", "both"].includes(interest ?? "") ? interest : null;
    const { rows } = await db.query<Row>(
      `select * from subscribers where ($1::text is null or interest = $1 or (interest = 'both' and $1 <> 'both')) order by created_at`,
      [f],
    );
    csv = toCsv(
      ["שם", "טלפון", "אימייל", "עניין", "הסכמה לעדכונים", "מועד הסכמה", "הוסר", "נוצר"],
      rows.map((r) => [r.name, formatPhoneLocal(r.phone), r.email, r.interest, r.consent_marketing ? "כן" : "לא", iso(r.consent_marketing_at), iso(r.unsubscribed_at), iso(r.created_at)]),
    );
    name = "subscribers";
  } else if (type === "inquiries") {
    const { rows } = await db.query<Row>(`select * from inquiries order by created_at`);
    csv = toCsv(
      ["שם", "טלפון", "אימייל", "תאריך מועדף", "אורחים", "סוג", "הודעה", "סטטוס", "הערות", "נוצר"],
      rows.map((r) => [r.name, formatPhoneLocal(r.phone), r.email, r.preferred_date, r.guests, r.event_type, r.message, r.status, r.admin_note, iso(r.created_at)]),
    );
    name = "inquiries";
  } else {
    return new NextResponse("Unknown export", { status: 400 });
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pnima-${name}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
