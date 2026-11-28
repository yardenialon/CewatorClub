import type { Metadata } from "next";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "הסרה מרשימת התפוצה", robots: { index: false } };

async function unsubscribe(token: string) {
  "use server";
  await db.query(
    `update subscribers set consent_marketing = false, unsubscribed_at = now(), updated_at = now() where unsubscribe_token = $1`,
    [token],
  );
}

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string; done?: string }> }) {
  const { token, done } = await searchParams;
  const valid = token && /^[a-f0-9]{36}$/.test(token);
  return (
    <section className="mx-auto max-w-lg px-5 pt-16 text-center">
      <h1 className="text-4xl">הסרה מרשימת התפוצה</h1>
      {done ? (
        <p className="mt-6 text-ink-muted">הוסרתם מהרשימה. לא נשלח לכם עוד עדכונים שיווקיים.</p>
      ) : valid ? (
        <form
          className="mt-8"
          action={async () => {
            "use server";
            await unsubscribe(token!);
            const { redirect } = await import("next/navigation");
            redirect("/unsubscribe?done=1");
          }}
        >
          <p className="text-ink-muted">לאשר הסרה מעדכונים על ערבים חדשים?</p>
          <button type="submit" className="btn mt-6">
            הסירו אותי
          </button>
        </form>
      ) : (
        <p className="mt-6 text-ink-muted">הקישור לא תקין. אפשר לפנות אלינו ונסיר אתכם ידנית.</p>
      )}
    </section>
  );
}
