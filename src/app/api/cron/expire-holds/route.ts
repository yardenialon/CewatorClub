import { NextResponse, type NextRequest } from "next/server";
import { sweepExpiredHolds } from "@/lib/stories";

export const dynamic = "force-dynamic";

/** Scheduled sweep (Vercel Cron, see vercel.json). Holds also expire lazily on every availability read. */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  await sweepExpiredHolds(new Date());
  return NextResponse.json({ ok: true });
}
