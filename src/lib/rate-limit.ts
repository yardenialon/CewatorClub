import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { db } from "./db";

/** Stored per form; IPs are hashed, never kept in clear. */
export async function clientKey(scope: string): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for")?.split(",")[0] ?? h.get("x-real-ip") ?? "local").trim();
  const salt = process.env.SESSION_SECRET ?? "pnima";
  return `${scope}:${createHash("sha256").update(salt + ip).digest("hex").slice(0, 24)}`;
}

/** Fixed window limiter backed by Postgres (works on serverless). Returns true when allowed. */
export async function rateLimit(scope: string, limit = 6, windowSeconds = 600): Promise<boolean> {
  const key = await clientKey(scope);
  try {
    const { rows } = await db.query<{ n: number }>(
      `select count(*) as n from rate_limit_hits where key = $1 and created_at > now() - make_interval(secs => $2)`,
      [key, windowSeconds],
    );
    if (rows[0].n >= limit) return false;
    await db.query(`insert into rate_limit_hits (key) values ($1)`, [key]);
    if (Math.random() < 0.02) await db.query(`delete from rate_limit_hits where created_at < now() - interval '1 day'`);
  } catch (e) {
    console.error("rate limit check failed", e);
  }
  return true;
}

/** Honeypot: a hidden field real people leave empty. */
export function isBot(fd: FormData): boolean {
  const trap = fd.get("company_website");
  return typeof trap === "string" && trap.length > 0;
}
