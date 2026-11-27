import { NextResponse, type NextRequest } from "next/server";
import { consumeLoginToken, startSession } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token") ?? "";
  const email = await consumeLoginToken(token);
  if (!email) return NextResponse.redirect(new URL("/admin/login?error=1", req.url));
  await startSession(email);
  return NextResponse.redirect(new URL("/admin", req.url));
}
