import "server-only";
import { config } from "../config";
import { db } from "../db";

export interface EmailMessage {
  to: string | string[];
  subject: string;
  html: string;
  template: string;
}

/**
 * The single email entry point. With RESEND_API_KEY set, sends through Resend.
 * Without it (local / demo), nothing leaves the server: the message is stored
 * in email_log and visible at /admin/outbox.
 * Never throws: a failed email must never fail a booking.
 */
export async function sendEmail(msg: EmailMessage): Promise<boolean> {
  const recipients = (Array.isArray(msg.to) ? msg.to : [msg.to]).filter(Boolean);
  if (recipients.length === 0) return false;
  let status: "sent" | "logged" | "failed" = "logged";
  let error: string | null = null;
  const provider = config.resendApiKey ? "resend" : "log";

  if (config.resendApiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${config.resendApiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: config.emailFrom, to: recipients, subject: msg.subject, html: msg.html }),
      });
      if (res.ok) status = "sent";
      else {
        status = "failed";
        error = `${res.status} ${await res.text().catch(() => "")}`.slice(0, 500);
      }
    } catch (e) {
      status = "failed";
      error = String(e).slice(0, 500);
    }
  } else if (process.env.NODE_ENV !== "production") {
    console.info(`[email:${msg.template}] → ${recipients.join(", ")} · ${msg.subject}`);
  }

  try {
    for (const to of recipients) {
      await db.query(
        `insert into email_log (to_address, subject, template, html, provider, status, error) values ($1,$2,$3,$4,$5,$6,$7)`,
        [to, msg.subject, msg.template, msg.html, provider, status, error],
      );
    }
  } catch (e) {
    console.error("email_log insert failed", e);
  }
  if (status === "failed") console.error(`[email] ${msg.template} failed: ${error}`);
  return status !== "failed";
}
