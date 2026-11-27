import type { Metadata } from "next";
import { ArchIllustration } from "@/components/brand/Illustration";
import { Divider, StarList } from "@/components/brand/Brand";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { config, whatsappLink } from "@/lib/config";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "חמישי שלכם · אירוע פרטי",
  description: "ימי הולדת עגולים, ערבי צוות, השקות. סוגרים את המקום רק בשבילכם: עד 45 אורחים, בימי חמישי.",
};

export default function PrivateEventsPage() {
  const wa = whatsappLink("היי, אשמח לשמוע על אירוע פרטי ביום חמישי");
  return (
    <>
      <section className="frame mx-auto max-w-6xl px-6 pb-16 pt-8 sm:px-10 md:pt-14">
        <div className="grid items-center gap-10 md:grid-cols-[1.1fr_0.9fr] md:gap-16">
          <div className="fade-in order-2 md:order-1">
            <p className="story-label">אירוע פרטי · ימי חמישי</p>
            <h1 className="mt-3 text-5xl sm:text-6xl md:text-7xl">חמישי שלכם</h1>
            <p className="mt-6 max-w-lg text-[1.15rem] text-ink/90">
              ימי הולדת עגולים, ערבי צוות, השקות. סוגרים את המקום רק בשבילכם: עד <span className="tnum">45</span> אורחים, תפריט שנבנה
              לערב, ואם רוצים גם מופע.
            </p>
            <StarList
              className="mt-8 text-[1.05rem]"
              items={[
                "מינימום 30 אורחים, עד 45",
                "תפריט למרכז השולחן שנבנה איתכם",
                "אפשר להוסיף מופע, שיחה או הפתעה",
                "מקדמה שומרת את התאריך",
              ]}
            />
            {config.showPrivateEventPrice && (
              <p className="mt-6 text-gold-bright">
                מ-<span className="ltr tnum">{formatPrice(config.privateEventPriceFrom)}</span> לאורח
              </p>
            )}
            <div className="mt-9 flex flex-wrap items-center gap-6">
              <a href="#inquiry" className="btn btn-solid">
                לתכנון הערב
              </a>
              {wa && (
                <a href={wa} className="link" target="_blank" rel="noopener noreferrer">
                  או דברו איתנו בוואטסאפ
                </a>
              )}
            </div>
          </div>
          <ArchIllustration name="table" className="fade-in-late order-1 mx-auto aspect-[5/7] w-[60%] max-w-xs md:order-2 md:w-full" />
        </div>
      </section>

      <section id="inquiry" aria-labelledby="inquiry-title" className="mx-auto max-w-3xl scroll-mt-6 px-5 pt-20">
        <div className="text-center">
          <Divider />
          <h2 id="inquiry-title" className="mt-5 text-4xl md:text-5xl">
            מתחילים בשיחה
          </h2>
          <p className="mx-auto mt-3 max-w-md text-ink-muted">
            השאירו כמה פרטים ונחזור אליכם. אין כאן חיוב ואין תפיסת תאריך: הצוות מאשר את הערב אחרי שמדברים.
          </p>
        </div>
        <div className="mt-10 border border-line-soft bg-surface/40 p-5 sm:p-8">
          <InquiryForm />
        </div>
      </section>
    </>
  );
}
