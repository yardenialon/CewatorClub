"use client";

import { useActionState, useEffect } from "react";
import { inquiryAction, type FormState } from "@/app/actions";
import { ConsentFields, Field, FormAlert, Honeypot, SubmitButton, TextField } from "./Fields";
import { track } from "@/lib/analytics";
import { Divider } from "@/components/brand/Brand";

const initial: FormState = { status: "idle" };

const EVENT_TYPES = [
  ["birthday", "יום הולדת"],
  ["company", "ערב חברה"],
  ["launch", "השקה"],
  ["other", "משהו אחר"],
] as const;

/** Upcoming Thursdays (Israel), for the date picker's suggestions. */
function nextThursdays(count: number): string[] {
  const out: string[] = [];
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + ((4 - d.getUTCDay() + 7) % 7 || 7));
  for (let i = 0; i < count; i++) {
    out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 7);
  }
  return out;
}

export function InquiryForm() {
  const [state, action] = useActionState(inquiryAction, initial);
  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" ? state.values : undefined;
  const thursdays = nextThursdays(26);

  useEffect(() => {
    if (state.status === "ok") track("inquiry_sent");
  }, [state.status]);

  if (state.status === "ok") {
    return (
      <div className="fade-in flex flex-col items-center gap-4 py-8 text-center" role="status">
        <Divider />
        <p className="font-display text-3xl">קיבלנו את הפרטים.</p>
        <p className="max-w-sm text-ink-muted">נחזור אליכם לתכנון הערב. אף תאריך לא נתפס עד שנדבר.</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="relative flex flex-col gap-6">
      <Honeypot />
      <fieldset>
        <legend className="mb-3 font-display text-2xl">איזה ערב תרצו לארח?</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {EVENT_TYPES.map(([v, l]) => (
            <label key={v} className="relative">
              <input type="radio" name="eventType" value={v} defaultChecked={values?.eventType === v} className="peer sr-only" />
              <span className="flex min-h-12 cursor-pointer items-center justify-center border border-line px-2 text-center transition-colors peer-checked:border-gold-bright peer-checked:bg-gold peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-bright hover:border-gold">
                {l}
              </span>
            </label>
          ))}
        </div>
        {errors.eventType && <p className="mt-1 text-sm text-err">{errors.eventType}</p>}
      </fieldset>

      <div key={values ? JSON.stringify(values) : "fresh"} className="grid gap-5 sm:grid-cols-2">
        <Field name="preferredDate" label="יום חמישי מועדף" error={errors.preferredDate} hint="אפשר להשאיר ריק אם התאריך גמיש">
          {(a) => (
            <select name="preferredDate" className="field-input" defaultValue={values?.preferredDate ?? ""} {...a}>
              <option value="">גמיש / עוד לא יודעים</option>
              {thursdays.map((d) => {
                const [y, m, day] = d.split("-");
                return (
                  <option key={d} value={d}>
                    יום חמישי, {day}.{m}.{y}
                  </option>
                );
              })}
            </select>
          )}
        </Field>
        <TextField
          name="guests"
          label="מספר אורחים"
          type="number"
          inputMode="numeric"
          min="30"
          max="45"
          dir="ltr"
          defaultValue={values?.guests ?? "35"}
          error={errors.guests}
          hint="בין 30 ל-45 אורחים"
        />
        <TextField name="name" label="שם מלא" autoComplete="name" defaultValue={values?.name} error={errors.name} className="sm:col-span-2" />
        <TextField name="phone" label="טלפון" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" defaultValue={values?.phone} error={errors.phone} />
        <TextField name="email" label="אימייל" type="email" autoComplete="email" dir="ltr" defaultValue={values?.email} error={errors.email} />
        <Field name="message" label="ספרו לנו על הערב (לא חובה)" error={errors.message} className="sm:col-span-2">
          {(a) => (
            <textarea
              name="message"
              rows={4}
              className="field-input"
              placeholder="מה חוגגים, איזו אווירה, האם תרצו מופע…"
              defaultValue={values?.message}
              {...a}
            />
          )}
        </Field>
        <div className="sm:col-span-2">
          <ConsentFields errors={errors} values={values} marketing={false} />
        </div>
      </div>
      {state.status === "error" && state.message && <FormAlert tone="error">{state.message}</FormAlert>}
      <div>
        <SubmitButton>שליחת פרטי האירוע</SubmitButton>
      </div>
    </form>
  );
}
