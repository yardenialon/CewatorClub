import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";
import { config } from "./config";
import { db } from "./db";

/**
 * Admin auth: passwordless email link. Exactly the emails in ADMIN_EMAILS can
 * sign in; there is no sign-up. Login links are single-use and last 15 minutes;
 * sessions are an HMAC-signed httpOnly cookie.
 */
const COOKIE = "pnima_admin";

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET must be set (32+ characters)");
  return new TextEncoder().encode(secret);
}

export function isAdminEmail(email: string) {
  return config.adminEmails.includes(email.trim().toLowerCase());
}

export async function createLoginToken(email: string) {
  return new SignJWT({ email: email.toLowerCase(), purpose: "login" })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime("15m")
    .sign(key());
}

/** Verifies a login link and marks it used. Returns the email or null. */
export async function consumeLoginToken(token: string): Promise<string | null> {
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.purpose !== "login" || typeof payload.email !== "string" || !payload.jti) return null;
    if (!isAdminEmail(payload.email)) return null;
    const used = await db.query(`select 1 from audit_log where action = 'login' and entity_id = $1`, [payload.jti]);
    if (used.rows.length) return null;
    await db.query(`insert into audit_log (actor, action, entity, entity_id) values ($1, 'login', 'admin', $2)`, [
      payload.email,
      payload.jti,
    ]);
    return payload.email;
  } catch {
    return null;
  }
}

export async function startSession(email: string) {
  const jwt = await new SignJWT({ email, purpose: "session" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(key());
  (await cookies()).set(COOKIE, jwt, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 14 * 24 * 3600,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function currentAdmin(): Promise<string | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    if (payload.purpose !== "session" || typeof payload.email !== "string") return null;
    return isAdminEmail(payload.email) ? payload.email : null; // removing an email from env revokes access
  } catch {
    return null;
  }
}

/** Use at the top of every admin page, action and route handler. */
export async function requireAdmin(): Promise<string> {
  const email = await currentAdmin();
  if (!email) redirect("/admin/login");
  return email;
}

export async function audit(actor: string, action: string, entity: string, entityId: string | null, details?: unknown) {
  await db.query(`insert into audit_log (actor, action, entity, entity_id, details) values ($1,$2,$3,$4,$5)`, [
    actor,
    action,
    entity,
    entityId,
    details ? JSON.stringify(details) : null,
  ]);
}
