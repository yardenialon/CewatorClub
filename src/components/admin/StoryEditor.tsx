"use client";

import { useActionState, useState } from "react";
import { saveStoryAction, type StoryFormState } from "@/app/admin/actions";
import { FormAlert, SubmitButton } from "@/components/forms/Fields";
import { ILLUSTRATIONS } from "@/components/brand/Illustration";
import type { MenuSection } from "@/lib/types";

export interface StoryFormValues {
  id?: string;
  number: number;
  slug: string;
  title: string;
  guest_name: string;
  category_label: string;
  teaser: string;
  subtitle: string;
  description: string;
  date: string;
  doors_time: string;
  start_time: string;
  day_type: "sunday" | "thursday";
  capacity: number;
  price_ils: number;
  max_party_size: number;
  hold_hours: number;
  registration_cutoff: string; // datetime-local in Israel time, '' = default
  included: string[];
  menu: MenuSection[];
  menu_subtitle: string;
  menu_note: string;
  illustration: string;
  image: string;
  image_position: string;
  image_alt: string;
  menu_images: string[];
  payment_url: string;
  payment_note: string;
  visibility: "draft" | "invite_only" | "public";
  show_address: boolean;
}

type EditableSection = { key: number; title: string; dishes: string; boxed: boolean };

function Input({
  label,
  name,
  error,
  hint,
  className = "",
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; hint?: string }) {
  return (
    <label className={`flex flex-col gap-1 text-sm ${className}`}>
      <span className="font-semibold">{label}</span>
      <input name={name} className="field-input" aria-invalid={error ? true : undefined} {...rest} />
      {hint && !error && <span className="text-xs text-ink-muted">{hint}</span>}
      {error && <span className="text-xs text-err">{error}</span>}
    </label>
  );
}

function Area({
  label,
  name,
  error,
  hint,
  className = "",
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string; error?: string; hint?: string }) {
  return (
    <label className={`flex flex-col gap-1 text-sm ${className}`}>
      <span className="font-semibold">{label}</span>
      <textarea name={name} className="field-input" aria-invalid={error ? true : undefined} {...rest} />
      {hint && !error && <span className="text-xs text-ink-muted">{hint}</span>}
      {error && <span className="text-xs text-err">{error}</span>}
    </label>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border border-line-soft bg-surface/30 p-4 sm:p-6">
      <legend className="px-2 font-display text-xl text-gold">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function StoryEditor({ initial }: { initial: StoryFormValues }) {
  const [state, action] = useActionState<StoryFormState, FormData>(saveStoryAction, { status: "idle" });
  const e = state.status === "error" ? state.errors : {};
  const [sections, setSections] = useState<EditableSection[]>(() =>
    initial.menu.map((s, i) => ({ key: i, title: s.title, dishes: s.dishes.join("\n"), boxed: !!s.boxed })),
  );
  const [date, setDate] = useState(initial.date);
  const weekday = date ? new Date(`${date}T12:00:00Z`).getUTCDay() : -1;

  const menuJson = JSON.stringify(
    sections
      .filter((s) => s.title.trim())
      .map((s) => ({
        title: s.title.trim(),
        dishes: s.dishes
          .split("\n")
          .map((d) => d.trim())
          .filter(Boolean),
        ...(s.boxed ? { boxed: true } : {}),
      })),
  );

  const update = (key: number, patch: Partial<EditableSection>) =>
    setSections((all) => all.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const move = (index: number, dir: -1 | 1) =>
    setSections((all) => {
      const next = [...all];
      const j = index + dir;
      if (j < 0 || j >= next.length) return all;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });

  return (
    <form action={action} className="flex flex-col gap-8">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="menu" value={menuJson} />

      <Panel title="הסיפור">
        <Input label="מספר סיפור" name="number" type="number" min={0} defaultValue={initial.number} error={e.number} hint="יוצג כשתי ספרות: 03" />
        <Input label="כתובת בעמוד (slug)" name="slug" dir="ltr" defaultValue={initial.slug} error={e.slug} hint="לדוגמה: habchira-harishona" />
        <Input label="שם הערב" name="title" defaultValue={initial.title} error={e.title} />
        <Input label="שם האורח" name="guest_name" defaultValue={initial.guest_name} hint='עד לאישור: [שם האורח]. ריק = בלי שם אורח' />
        <Input label="סוג הערב" name="category_label" defaultValue={initial.category_label} error={e.category_label} hint="ערב אקוסטי, ערב מנטליזם…" />
        <Input label="משפט פתיחה" name="teaser" defaultValue={initial.teaser} hint="שאלה או רגע מתוך הערב" />
        <Input label="כותרת משנה" name="subtitle" defaultValue={initial.subtitle} className="sm:col-span-2" />
        <Area label="תיאור" name="description" rows={5} defaultValue={initial.description} className="sm:col-span-2" hint="שורה ריקה = פסקה חדשה" />
        <Area
          label="מה כלול"
          name="included"
          rows={3}
          defaultValue={initial.included.join("\n")}
          className="sm:col-span-2"
          hint="פריט בכל שורה. יוצג עם ✦"
        />
      </Panel>

      <Panel title="מועד, מקומות ומחיר">
        <Input label="תאריך" name="date" type="date" value={date} onChange={(ev) => setDate(ev.target.value)} error={e.date} />
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">סוג יום</span>
          <select name="day_type" className="field-input" defaultValue={initial.day_type}>
            <option value="sunday">ראשון · ערב סיפור</option>
            <option value="thursday">חמישי · הפקה עצמית</option>
          </select>
          {weekday !== 0 && weekday !== 4 && date && <span className="text-xs text-gold">שימו לב: התאריך אינו ראשון או חמישי</span>}
        </label>
        <Input label="קבלת פנים" name="doors_time" type="time" defaultValue={initial.doors_time} error={e.doors_time} />
        <Input label="תחילת הערב" name="start_time" type="time" defaultValue={initial.start_time} error={e.start_time} />
        <Input label="מספר מקומות" name="capacity" type="number" min={1} defaultValue={initial.capacity} error={e.capacity} />
        <Input label="מחיר לאורח (₪)" name="price_ils" type="number" min={0} defaultValue={initial.price_ils} error={e.price_ils} />
        <Input label="מקסימום מקומות בהרשמה אחת" name="max_party_size" type="number" min={1} max={12} defaultValue={initial.max_party_size} />
        <Input label="זמן החזקה עד תשלום (שעות)" name="hold_hours" type="number" min={1} max={168} defaultValue={initial.hold_hours} />
        <Input
          label="סגירת הרשמה"
          name="registration_cutoff"
          type="datetime-local"
          defaultValue={initial.registration_cutoff}
          hint="ריק = 12:00 ביום הערב (שעון ישראל)"
          className="sm:col-span-2"
        />
      </Panel>

      <fieldset className="border border-line-soft bg-surface/30 p-4 sm:p-6">
        <legend className="px-2 font-display text-xl text-gold">תפריט הערב</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="סגנון הארוחה" name="menu_subtitle" defaultValue={initial.menu_subtitle} hint="לדוגמה: טאפסים למרכז השולחן" />
          <Input label="הערה בתחתית התפריט" name="menu_note" defaultValue={initial.menu_note} hint="התפריט עשוי להשתנות…" />
        </div>
        {e.menu && <p className="mt-3 text-sm text-err">{e.menu}</p>}
        <ol className="mt-5 flex flex-col gap-4">
          {sections.map((s, i) => (
            <li key={s.key} className="border border-line-soft p-4">
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-1 flex-col gap-1 text-sm">
                  <span className="font-semibold">כותרת הקבוצה</span>
                  <input className="field-input" value={s.title} onChange={(ev) => update(s.key, { title: ev.target.value })} />
                </label>
                <label className="flex items-center gap-2 pb-3 text-sm">
                  <input type="checkbox" className="check" checked={s.boxed} onChange={(ev) => update(s.key, { boxed: ev.target.checked })} />
                  כותרת במסגרת (בר)
                </label>
              </div>
              <label className="mt-3 flex flex-col gap-1 text-sm">
                <span className="font-semibold">מנות (מנה בכל שורה)</span>
                <textarea className="field-input" rows={Math.max(3, s.dishes.split("\n").length)} value={s.dishes} onChange={(ev) => update(s.key, { dishes: ev.target.value })} />
              </label>
              <div className="mt-3 flex gap-2 text-sm">
                <button type="button" onClick={() => move(i, -1)} className="border border-line px-3 py-1 hover:border-gold" aria-label="הזזה למעלה">
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} className="border border-line px-3 py-1 hover:border-gold" aria-label="הזזה למטה">
                  ↓
                </button>
                <button
                  type="button"
                  onClick={() => setSections((all) => all.filter((x) => x.key !== s.key))}
                  className="ms-auto border border-err/50 px-3 py-1 text-err"
                >
                  מחיקת קבוצה
                </button>
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          onClick={() => setSections((all) => [...all, { key: Date.now(), title: "", dishes: "", boxed: false }])}
          className="mt-4 border border-dashed border-gold/60 px-4 py-2 text-gold hover:border-gold"
        >
          + קבוצת מנות
        </button>
      </fieldset>

      <Panel title="תמונה ותשלום">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">איור (כשאין תמונה מאושרת)</span>
          <select name="illustration" className="field-input" defaultValue={initial.illustration}>
            {Object.entries(ILLUSTRATIONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="צילום האורח (קישור)"
          name="image"
          dir="ltr"
          defaultValue={initial.image}
          hint="רק צילום שהאמן אישר לפרסום. העלו ל-Supabase Storage והדביקו את הקישור הציבורי"
        />
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">מיקוד הפנים בתמונה</span>
          <select name="image_position" className="field-input" defaultValue={initial.image_position}>
            <option value="50% 30%">מרכז, למעלה (ברירת מחדל)</option>
            <option value="30% 25%">פנים בצד ימין של התמונה</option>
            <option value="70% 25%">פנים בצד שמאל של התמונה</option>
            <option value="50% 15%">מרכז, גבוה מאוד</option>
            <option value="50% 50%">מרכז התמונה</option>
          </select>
          <span className="text-xs text-ink-muted">כך הפנים נשארים בתוך הקשת כשהיא נפתחת</span>
        </label>
        <Input label="תיאור התמונה (לקוראי מסך)" name="image_alt" defaultValue={initial.image_alt} hint="לדוגמה: האורח מנגן בגיטרה אקוסטית" />
        <Area
          label="צילומי מנות לצדי התפריט"
          name="menu_images"
          dir="ltr"
          rows={3}
          defaultValue={initial.menu_images.join("\n")}
          className="sm:col-span-2"
          hint="שורה לכל צילום, עד 4, בפורמט: קישור | שם המנה שבצילום. הראשון מופיע גם בדף הבית"
        />
        <Input label="קישור לתשלום (Bit / PayBox)" name="payment_url" dir="ltr" defaultValue={initial.payment_url} error={e.payment_url} />
        <Input label="הנחיות תשלום" name="payment_note" defaultValue={initial.payment_note} hint="ריק = ״פרטי התשלום יישלחו בוואטסאפ״" />
      </Panel>

      <Panel title="פרסום">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-semibold">מצב</span>
          <select name="visibility" className="field-input" defaultValue={initial.visibility}>
            <option value="draft">טיוטה (מוסתר)</option>
            <option value="invite_only">בהזמנה בלבד (קישור ישיר, לא ברשימות)</option>
            <option value="public">ציבורי</option>
          </select>
        </label>
        <label className="flex items-center gap-3 self-end pb-3 text-sm">
          <input type="checkbox" name="show_address" className="check" defaultChecked={initial.show_address} />
          להציג כתובת מלאה בעמוד
        </label>
      </Panel>

      {state.status === "error" && <FormAlert tone="error">{state.message}</FormAlert>}
      <div className="sticky bottom-0 -mx-4 border-t border-line-soft bg-bg-deep/95 px-4 py-3 backdrop-blur">
        <SubmitButton pendingText="שומרים…">שמירה</SubmitButton>
      </div>
    </form>
  );
}
