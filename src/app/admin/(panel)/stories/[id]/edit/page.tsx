import Link from "next/link";
import { notFound } from "next/navigation";
import { Flash } from "@/components/admin/Admin";
import { StoryEditor } from "@/components/admin/StoryEditor";
import { db } from "@/lib/db";
import type { Story } from "@/lib/types";

export const metadata = { title: "עריכת סיפור" };

export default async function EditStory({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id } = await params;
  const { ok } = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { rows } = await db.query<Story & { cutoff_local: string | null }>(
    `select *, to_char(registration_cutoff at time zone 'Asia/Jerusalem', 'YYYY-MM-DD"T"HH24:MI') as cutoff_local from stories where id = $1`,
    [id],
  );
  const s = rows[0];
  if (!s) notFound();
  return (
    <>
      <Flash ok={ok} />
      <Link href={`/admin/stories/${id}`} className="link text-sm">
        → חזרה לניהול הערב
      </Link>
      <h1 className="mb-8 mt-3 text-4xl">עריכה: {s.title}</h1>
      <StoryEditor
        initial={{
          id: s.id,
          number: s.number,
          slug: s.slug,
          title: s.title,
          guest_name: s.guest_name ?? "",
          category_label: s.category_label,
          teaser: s.teaser ?? "",
          subtitle: s.subtitle ?? "",
          description: s.description,
          date: s.date,
          doors_time: s.doors_time.slice(0, 5),
          start_time: s.start_time.slice(0, 5),
          day_type: s.day_type,
          capacity: s.capacity,
          price_ils: s.price_ils,
          max_party_size: s.max_party_size,
          hold_hours: s.hold_hours,
          registration_cutoff: s.cutoff_local ?? "",
          included: s.included,
          menu: s.menu,
          menu_subtitle: s.menu_subtitle ?? "",
          menu_note: s.menu_note ?? "",
          illustration: s.illustration,
          image: s.image ?? "",
          image_position: s.image_position,
          image_alt: s.image_alt ?? "",
          menu_images: s.menu_images,
          payment_url: s.payment_url ?? "",
          payment_note: s.payment_note ?? "",
          visibility: s.visibility,
          show_address: s.show_address,
        }}
      />
    </>
  );
}
