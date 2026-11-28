"use server";

import { config } from "@/lib/config";
import { createLoginToken, isAdminEmail } from "@/lib/admin-auth";
import { sendEmail } from "@/lib/email/send";
import { adminLoginEmail } from "@/lib/email/templates";
import { rateLimit } from "@/lib/rate-limit";

export type LoginState = { status: "idle" } | { status: "sent"; devLink?: string } | { status: "error"; message: string };

export async function requestLoginLink(_prev: LoginState, fd: FormData): Promise<LoginState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { status: "error", message: "נא להזין כתובת אימייל" };
  if (!(await rateLimit("admin-login", 5, 900))) return { status: "error", message: "יותר מדי ניסיונות. נסו שוב בעוד רבע שעה." };
  // Same answer whether or not the email is an admin: no account probing.
  if (!isAdminEmail(email)) return { status: "sent" };
  const token = await createLoginToken(email);
  const url = `${config.siteUrl}/admin/auth?token=${encodeURIComponent(token)}`;
  await sendEmail({ to: email, ...adminLoginEmail(url) });
  // Local demo without an email provider: show the link on screen. Never in production.
  const devLink = process.env.NODE_ENV !== "production" && !config.resendApiKey ? url : undefined;
  return { status: "sent", devLink };
}
