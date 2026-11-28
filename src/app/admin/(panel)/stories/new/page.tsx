import { StoryEditor } from "@/components/admin/StoryEditor";
import { placeholders } from "@/lib/config";
import { db } from "@/lib/db";

export const metadata = { title: "סיפור חדש" };

export default async function NewStory() {
  const { rows } = await db.query<{ n: number; d: string }>(
    `select coalesce(max(number),0)+1 as n,
            to_char(greatest(coalesce(max(date), current_date), current_date) + ((7 - extract(dow from greatest(coalesce(max(date), current_date), current_date))::int) % 7 + 7) % 7 + 7, 'YYYY-MM-DD') as d
       from stories where day_type = 'sunday'`,
  );
  return (
    <>
      <h1 className="mb-8 text-4xl">סיפור חדש</h1>
      <StoryEditor
        initial={{
          number: rows[0].n,
          slug: "",
          title: "",
          guest_name: placeholders.guest,
          category_label: "",
          teaser: "",
          subtitle: "",
          description: "",
          date: rows[0].d,
          doors_time: "19:30",
          start_time: "20:15",
          day_type: "sunday",
          capacity: 45,
          price_ils: 0,
          max_party_size: 6,
          hold_hours: 24,
          registration_cutoff: "",
          included: [],
          menu: [
            { title: "פתיחה לשולחן", dishes: [] },
            { title: "מנות לחלוקה", dishes: [] },
            { title: "סיום מתוק", dishes: [] },
          ],
          menu_subtitle: "",
          menu_note: "התפריט עשוי להשתנות.",
          illustration: "table",
          image: "",
          image_position: "50% 30%",
          image_alt: "",
          menu_images: [],
          payment_url: "",
          payment_note: "",
          visibility: "draft",
          show_address: false,
        }}
      />
    </>
  );
}
