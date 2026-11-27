import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArchOutline, Divider, StoryLabel } from "@/components/brand/Brand";
import { config, placeholders, whatsappLink } from "@/lib/config";
import { formatDateLong, formatDateTime, formatPrice, formatTime, guestsPhrase } from "@/lib/format";
import { createPaymentIntent } from "@/lib/payments";
import { getRegistrationByToken } from "@/lib/stories";
import { TrackOnce } from "@/components/site/TrackOnce";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "ההזמנה שלכם", robots: { index: false, follow: false } };

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const { token } = await params;
  const { new: isNew } = await searchParams;
  const data = await getRegistrationByToken(token);
  if (!data) notFound();
  const { registration: reg, story } = data;
  const payment = await createPaymentIntent(story, reg);
  const total = story.price_ils * reg.party_size;
  const wa = whatsappLink(`היי, לגבי הזמנה ${reg.reference} לסיפור ${story.title}`);
  const address = reg.status === "paid" && config.venueAddress ? config.venueAddress : null;

  const heading = {
    held: "שמרנו לכם מקום",
    paid: "המקומות שלכם שמורים",
    expired: "ההחזקה על המקומות פגה",
    cancelled: "ההזמנה בוטלה",
  }[reg.status];

  return (
    <section className="mx-auto max-w-xl px-4 pb-10 pt-6">
      {isNew && reg.status === "held" && <TrackOnce event="registered" props={{ slug: story.slug }} />}
      <article className="frame relative overflow-hidden bg-gradient-to-b from-wine/60 via-bg to-bg-deep px-7 pb-12 pt-14 text-center sm:px-12">
        <div className="glow inset-x-0 -top-16 h-52 opacity-60" />
        <div className="relative">
          <ArchOutline className="mx-auto h-16 w-11" glow={reg.status === "paid" || reg.status === "held"} />
          <div className="mt-5">
            <StoryLabel number={story.number} category={story.category_label} />
          </div>
          <h1 className="fade-in mt-4 text-4xl sm:text-5xl">{heading}</h1>
          {reg.status === "paid" && <p className="mt-3 text-xl text-gold">נתראה בפנימה.</p>}
          {reg.status === "held" && reg.hold_expires_at && (
            <p className="mx-auto mt-4 max-w-sm text-ink/90">
              המקומות מוחזקים עבורכם עד <strong className="font-semibold text-gold-bright">{formatDateTime(reg.hold_expires_at)}</strong>.
              ההזמנה תאושר אחרי התשלום.
            </p>
          )}
          {reg.status === "expired" && (
            <p className="mx-auto mt-4 max-w-sm text-ink-muted">לא התקבל תשלום עד המועד, והמקומות שוחררו. אפשר לנסות להירשם שוב.</p>
          )}
          {reg.status === "cancelled" && <p className="mx-auto mt-4 max-w-sm text-ink-muted">אם זו טעות, כתבו לנו ונבדוק.</p>}

          <Divider className="my-8" />

          <dl className="mx-auto grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-start">
            <dt className="text-ink-muted">מספר הזמנה</dt>
            <dd className="ltr tnum justify-self-start font-semibold tracking-wider">{reg.reference}</dd>
            <dt className="text-ink-muted">הערב</dt>
            <dd>{story.title}</dd>
            <dt className="text-ink-muted">מועד</dt>
            <dd>{formatDateLong(story.date)}</dd>
            <dt className="text-ink-muted">שעות</dt>
            <dd>
              קבלת פנים <span className="ltr tnum">{formatTime(story.doors_time)}</span> · תחילה{" "}
              <span className="ltr tnum">{formatTime(story.start_time)}</span>
            </dd>
            <dt className="text-ink-muted">אורחים</dt>
            <dd>{guestsPhrase(reg.party_size)}</dd>
            <dt className="text-ink-muted">סכום</dt>
            <dd className="ltr tnum justify-self-start">{formatPrice(total)}</dd>
            <dt className="text-ink-muted">כתובת</dt>
            <dd>{address ?? placeholders.address}</dd>
            {reg.status === "paid" && config.parkingNote && (
              <>
                <dt className="text-ink-muted">חניה</dt>
                <dd>{config.parkingNote}</dd>
              </>
            )}
          </dl>

          {reg.status === "held" && (
            <div className="mt-10 border border-line bg-surface/50 px-5 py-6">
              <h2 className="text-2xl">תשלום</h2>
              {payment.url ? (
                <>
                  <p className="mt-2 text-ink-muted">
                    לאישור המקומות, העבירו <span className="ltr tnum text-ink">{formatPrice(payment.amountIls)}</span>:
                  </p>
                  <a href={payment.url} className="btn btn-solid mt-5" target="_blank" rel="noopener noreferrer">
                    לתשלום
                  </a>
                  {payment.note && <p className="mt-4 text-sm text-ink-muted">{payment.note}</p>}
                </>
              ) : (
                <p className="mt-2 text-ink/90">{payment.note}</p>
              )}
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            {(reg.status === "paid" || reg.status === "held") && (
              <a href={`/booking/${reg.token}/calendar.ics`} className="link">
                הוספה ליומן
              </a>
            )}
            {reg.status === "expired" && (
              <Link href={`/stories/${story.slug}#register`} className="btn">
                להרשמה מחדש
              </Link>
            )}
            {wa && (
              <a href={wa} className="link" target="_blank" rel="noopener noreferrer">
                שאלה? כתבו לנו בוואטסאפ
              </a>
            )}
          </div>
        </div>
      </article>
      <p className="mt-6 text-center text-sm text-ink-muted">הקישור לעמוד הזה אישי. שלחנו אותו גם לאימייל שלכם.</p>
    </section>
  );
}
