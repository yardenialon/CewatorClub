import { config } from "@/lib/config";
import { getRegistrationByToken } from "@/lib/stories";

export const dynamic = "force-dynamic";

const icsDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s: string) => s.replace(/[\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
const minutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await getRegistrationByToken(token);
  if (!data || !["held", "paid"].includes(data.registration.status)) return new Response("Not found", { status: 404 });
  const { story, registration } = data;
  const start = new Date(story.starts_at);
  const doors = new Date(start.getTime() - (minutes(story.start_time) - minutes(story.doors_time)) * 60_000);
  const end = new Date(start.getTime() + 3 * 3600_000);
  const body = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//PNIMA//pnima.club//HE",
    "BEGIN:VEVENT",
    `UID:${registration.id}@pnima.club`,
    `DTSTAMP:${icsDate(new Date())}`,
    `DTSTART:${icsDate(doors)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${esc(`PNIMA · ${story.title}`)}`,
    `LOCATION:${esc(registration.status === "paid" && config.venueAddress ? config.venueAddress : config.area)}`,
    `DESCRIPTION:${esc(`הזמנה ${registration.reference}\n${config.siteUrl}/booking/${registration.token}`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  return new Response(body, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="pnima-${story.slug}.ics"`,
    },
  });
}
