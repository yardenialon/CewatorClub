/**
 * Seeds the known schedule. Safe to run more than once (skips existing slugs).
 *   npm run db:seed            → stories only
 *   npm run db:seed -- --demo  → plus fictional demo bookings (local/demo only, never production)
 *
 * Concepts come from the brand brief. Guest names stay "[שם האורח]" until an
 * artist confirms and supplies an approved photo.
 */
import { randomBytes, randomInt } from "node:crypto";
import { Client } from "pg";

const GUEST = "[שם האורח]";

const stories = [
  {
    number: 1,
    slug: "bein-hamitarim",
    title: "בין המיתרים",
    guest_name: GUEST,
    category_label: "ערב אקוסטי",
    teaser: "גיטרה אקוסטית, כמה צעדים מהכיסא שלכם.",
    description:
      "ערב של שירים וסיפורים מאחורי הקלעים: איך נולד שיר, מה קרה באולפן, ומה לא נכנס לאלבום.\n\nהערב הראשון של פנימה, בהזמנה אישית.",
    date: "2026-12-20",
    day_type: "sunday",
    visibility: "invite_only",
    price_ils: 300,
    illustration: "guitar",
    included: ["הופעה אקוסטית מקרוב", "תפריט שרינג למרכז השולחן", "בר חופשי"],
    menu_subtitle: "תפריט שרינג מוקפד · פיוז׳ן עכשווי",
    menu: [
      { title: "פתיחה לשולחן", dishes: ["פוקאצ׳ה חמה, חמאה מוקצפת, שמן זית וזיתים מתובלים"] },
      {
        title: "מנות שרינג",
        dishes: [
          "בוראטה קרמית עם עגבניות צבעוניות, בזיליקום ופיסטוק",
          "קרודו דג ים עם ויניגרט הדרים ושמן עשבים",
          "ארנצ׳יני פטריות וכמהין עם איולי לימון",
          "ניוקי חמאת מרווה עם פטריות צלויות ופרמזן",
          "סלט עלים ועשבי תיבול בוויניגרט עדין",
        ],
      },
      { title: "סיום מתוק", dishes: ["טירמיסו אישי / פנה קוטה וניל"] },
      {
        title: "בר חופשי",
        boxed: true,
        dishes: [
          "קוקטייל קבלת פנים של PNIMA",
          "יינות לבן · אדום · רוזה",
          "אפרול שפריץ · נגרוני · ג׳ין וטוניק",
          "בירה · וודקה · ג׳ין · וויסקי",
          "שתייה קלה · סודה · מים · אספרסו",
        ],
      },
    ],
    menu_note: "התפריט עשוי להשתנות בהתאם לעונה ולזמינות חומרי הגלם.",
  },
  {
    number: 2,
    slug: "mi-hayitem-mazminim",
    title: "את מי הייתם מזמינים לשולחן?",
    guest_name: GUEST,
    category_label: "ערב פילוסופי",
    teaser: "כיסא אחד נשאר פנוי.",
    description:
      "כל אורח כותב את שמו של אדם שהיה רוצה לפגוש, ואת השאלה הראשונה שהיה שואל אותו. מכאן מתחילה השיחה.\n\nסלון פילוסופי סביב שולחן אחד, בהזמנה אישית.",
    date: "2026-12-27",
    day_type: "sunday",
    visibility: "invite_only",
    price_ils: 300,
    illustration: "chair",
    included: ["שיחה פתוחה סביב השולחן", "טאפסים למרכז השולחן", "משקה פתיחה לבחירה"],
    menu_subtitle: "טאפסים למרכז השולחן",
    menu: [],
    menu_note: "התפריט ייחשף בקרוב.",
  },
  {
    number: 3,
    slug: "hakol-baton",
    title: "הכול בטון.",
    guest_name: GUEST,
    category_label: "ערב נשים",
    teaser: "״אני כבר בדרך.״",
    description:
      "תגידי את זה כשאת באמת בדרך. ועכשיו כשאת עדיין במיטה.\n\nמפגש קומי על הרגע שבו משפט יומיומי מקבל קול, ודמות נכנסת לחדר. משפטים שהקהל מביא הם נקודת הפתיחה.",
    date: "2027-01-03",
    day_type: "sunday",
    visibility: "public",
    price_ils: 300,
    illustration: "microphone",
    included: ["מפגש קומי מקרוב", "טאפסים למרכז השולחן", "קוקטייל פתיחה"],
    menu_subtitle: "טאפסים למרכז השולחן",
    menu: [
      {
        title: "מרימות כוס",
        boxed: true,
        dishes: ["ג׳ין, לימון ולואיזה · כוס יין · סודה עם אגס וג׳ינג׳ר", "משקה אחד כלול. משקאות נוספים בתשלום."],
      },
      { title: "עד שכולן מתיישבות", dishes: ["לחם מחמצת חם, פלפלים קלויים ולבנה", "עלי אנדיב עם אגס, אגוזי לוז וויניגרט חרדל"] },
      {
        title: "חם למרכז השולחן",
        dishes: ["תפוחי אדמה מעוכים ופריכים עם איולי שום צלוי", "נתחי לברק צרובים עם סלט עשבים ולימון"],
      },
      { title: "מילה מתוקה לסיום", dishes: ["קרם שוקולד מריר, שמן זית ושברי שומשום מקורמל"] },
    ],
    menu_note: "תפריט מוצע. התפריט עשוי להשתנות.",
  },
  {
    number: 4,
    slug: "habchira-harishona",
    title: "הבחירה הראשונה",
    guest_name: GUEST,
    category_label: "ערב מנטליזם",
    teaser: "עיגול, משולש או ריבוע. בחרו צורה ושמרו אותה לעצמכם.",
    description: "מה משך לכם את העין, ומתי בדיוק החלטתם?\n\nמנטליזם מקרוב, סביב שולחן אחד, עם מי שיושב לידכם.",
    date: "2027-01-10",
    day_type: "sunday",
    visibility: "public",
    price_ils: 300,
    illustration: "shapes",
    included: ["מנטליזם מקרוב", "טאפסים למרכז השולחן", "משקה פתיחה לבחירה"],
    menu_subtitle: "טאפסים למרכז השולחן",
    menu: [
      { title: "פתיחה לשולחן", dishes: ["מחמצת חמה, שמן זית וקרם שעועית לבנה עם שום צלוי"] },
      {
        title: "מנות לחלוקה",
        dishes: [
          "לברק נא עם מלפפון, אשכולית אדומה ושמן שמיר",
          "ריבועי פולנטה צרובים עם פטריות ותימין",
          "כרובית צלויה עם טחינה לימונית ושקדים קלויים",
        ],
      },
      { title: "סיום מתוק", dishes: ["טארט שוקולד מריר, מלח ים ושבר שומשום מקורמל"] },
      { title: "משקה פתיחה לבחירה", boxed: true, dishes: ["ג׳ין, אשכולית ורוזמרין", "כוס יין", "סודה עם ליים ונענע"] },
    ],
    menu_note: "משקאות נוספים בתשלום. מידע על אלרגנים מתקבל מהמטבח.",
  },
  {
    number: 5,
    slug: "erev-hashaka",
    title: "ערב ההשקה",
    guest_name: null,
    category_label: "סוף השנה",
    teaser: "[טיוטה] ערב ההשקה של סוף השנה. טרם אושר.",
    description: "[טיוטה] פרטי הערב יתעדכנו לאחר אישור.",
    date: "2026-12-31",
    day_type: "thursday",
    visibility: "draft",
    price_ils: 0,
    illustration: "glass",
    included: [],
    menu_subtitle: null,
    menu: [],
    menu_note: null,
  },
];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  const demo = process.argv.includes("--demo");
  const client = new Client({ connectionString: url, ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined });
  await client.connect();
  try {
    for (const s of stories) {
      const res = await client.query(
        `insert into stories (number, slug, title, guest_name, category_label, teaser, description, date, day_type,
           visibility, price_ils, illustration, included, menu, menu_subtitle, menu_note)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
         on conflict (slug) do nothing returning id`,
        [
          s.number, s.slug, s.title, s.guest_name, s.category_label, s.teaser, s.description, s.date, s.day_type,
          s.visibility, s.price_ils, s.illustration, JSON.stringify(s.included), JSON.stringify(s.menu), s.menu_subtitle, s.menu_note,
        ],
      );
      console.log(res.rowCount ? `✓ story ${s.number} ${s.slug}` : `· story ${s.slug} exists`);
    }

    if (demo) {
      // Fictional bookings so the seat visuals have something to show. Never run in production.
      const fill: Record<string, { paid: number; held: number }> = {
        "hakol-baton": { paid: 31, held: 6 },
        "habchira-harishona": { paid: 12, held: 4 },
        "bein-hamitarim": { paid: 20, held: 0 },
      };
      for (const [slug, plan] of Object.entries(fill)) {
        const { rows } = await client.query(`select id, number from stories where slug=$1`, [slug]);
        const story = rows[0];
        const existing = await client.query(`select count(*)::int as n from registrations where story_id=$1`, [story.id]);
        if (existing.rows[0].n > 0) continue;
        let left = plan.paid + plan.held;
        let i = 0;
        while (left > 0) {
          const size = Math.min(left, [2, 2, 3, 4, 2, 1][i % 6]);
          const status = left > plan.held ? "paid" : "held";
          i++;
          await client.query(
            `insert into registrations (story_id, reference, token, name, phone, email, party_size, status, hold_expires_at, paid_at, consent_terms_at, dietary_notes)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, now(), $11)`,
            [
              story.id,
              `P${String(story.number).padStart(2, "0")}-${randomInt(1000, 9999)}${i}`,
              randomBytes(18).toString("base64url"),
              `אורח לדוגמה ${i}`,
              `+97250000${String(1000 + i + story.number * 100).slice(-4)}`,
              `demo${story.number}-${i}@example.com`,
              size,
              status,
              status === "held" ? new Date(Date.now() + 20 * 3600_000) : null,
              status === "paid" ? new Date() : null,
              i % 4 === 0 ? "צמחוני" : null,
            ],
          );
          left -= size;
        }
        console.log(`✓ demo bookings for ${slug}`);
      }
    }
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
