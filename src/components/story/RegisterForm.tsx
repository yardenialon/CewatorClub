"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { registerAction, type FormState } from "@/app/actions";
import { ConsentFields, FormAlert, Honeypot, SubmitButton, TextField, Field } from "@/components/forms/Fields";
import { SeatTable } from "./SeatTable";
import { Divider } from "@/components/brand/Brand";
import { track } from "@/lib/analytics";

const initial: FormState = { status: "idle" };

export function RegisterForm({
  slug,
  price,
  maxParty,
  capacity,
  taken,
  holdHours,
  full,
}: {
  slug: string;
  price: number;
  maxParty: number;
  capacity: number;
  taken: number;
  holdHours: number;
  full: boolean;
}) {
  const [state, action] = useActionState(registerAction, initial);
  const [party, setParty] = useState(2 <= maxParty ? 2 : 1);
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const free = Math.max(0, capacity - taken);
  const fits = party <= free;
  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status === "error") {
      const first = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      first?.focus();
    }
    if (state.status === "waitlisted" && state.partySize > 0) track("waitlisted", { slug });
  }, [state, slug]);

  if (state.status === "waitlisted") {
    return (
      <div className="fade-in flex flex-col items-center gap-4 py-6 text-center" role="status">
        <Divider />
        <h3 className="text-2xl md:text-3xl">אתם ברשימת ההמתנה</h3>
        <p className="max-w-md text-ink-muted">
          אין כרגע מספיק מקומות לכל הקבוצה, אז רשמנו אתכם לרשימת ההמתנה
          {state.position > 0 && (
            <>
              {" "}
              במקום <span className="tnum text-gold-bright">{state.position}</span> בתור
            </>
          )}
          . אם יתפנה מקום לכל הקבוצה, נשלח מייל עם פרטי התשלום.
        </p>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      className="relative flex flex-col gap-7"
      onFocus={() => {
        if (!started.current) {
          started.current = true;
          track("start_form", { slug });
        }
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <Honeypot />

      {/* Step 1: how many seats */}
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 text-xl font-display md:text-2xl">כמה מקומות לשמור לכם?</legend>
        <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-describedby="party-summary">
          {Array.from({ length: maxParty }, (_, i) => i + 1).map((n) => (
            <label key={n} className="relative">
              <input
                type="radio"
                name="partySize"
                value={n}
                checked={party === n}
                onChange={() => setParty(n)}
                className="peer sr-only"
                aria-label={n === 1 ? "מקום אחד" : `${n} מקומות`}
              />
              <span
                className="tnum flex h-12 cursor-pointer items-center justify-center border border-line text-lg transition-colors peer-checked:border-gold-bright peer-checked:bg-gold peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-bright hover:border-gold"
                aria-hidden="true"
              >
                {n}
              </span>
            </label>
          ))}
        </div>
        {errors.partySize && <p className="text-sm text-err">{errors.partySize}</p>}
        <SeatTable capacity={capacity} paid={taken} preview={fits ? party : 0} className="opacity-90" />
        <p id="party-summary" className="text-[0.95rem]" aria-live="polite">
          {fits ? (
            <>
              <span className="tnum">{party === 1 ? "מקום אחד" : `${party} מקומות`}</span>
              <span className="mx-2 text-gold">·</span>
              <span className="ltr tnum font-semibold">{(price * party).toLocaleString("he-IL")} ₪</span>
              {party > 1 && (
                <span className="text-ink-muted">
                  {" "}
                  (<span className="ltr tnum">{price} ₪</span> לאורח)
                </span>
              )}
            </>
          ) : (
            <span className="text-gold-bright">
              {full ? "הערב מלא כרגע." : free === 1 ? "נשאר מקום אחד בלבד." : `נשארו ${free} מקומות בלבד.`} נרשום את הקבוצה
              שלכם לרשימת ההמתנה, ואם יתפנה מקום לכולם נפנה אליכם.
            </span>
          )}
        </p>
      </fieldset>

      {/* Step 2: who is coming */}
      <div key={values ? JSON.stringify(values) : "fresh"} className="grid gap-5 md:grid-cols-2">
        <TextField name="name" label="שם מלא" autoComplete="name" required defaultValue={values?.name} error={errors.name} className="md:col-span-2" />
        <TextField
          name="phone"
          label="טלפון נייד"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="050-1234567"
          required
          defaultValue={values?.phone}
          error={errors.phone}
        />
        <TextField
          name="email"
          label="אימייל"
          type="email"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          required
          defaultValue={values?.email}
          error={errors.email}
          hint="לשם נשלח את האישור ופרטי התשלום"
        />
        <Field name="dietaryNotes" label="העדפות או רגישויות במזון (לא חובה)" error={errors.dietaryNotes} className="md:col-span-2">
          {(a) => <textarea name="dietaryNotes" rows={2} className="field-input" defaultValue={values?.dietaryNotes} {...a} />}
        </Field>
        <div className="md:col-span-2">
          <ConsentFields errors={errors} values={values} />
        </div>
      </div>

      {state.status === "error" && state.message && <FormAlert tone="error">{state.message}</FormAlert>}
      {state.status === "error" && !state.message && Object.keys(errors).length > 0 && (
        <p className="sr-only" role="alert">
          יש שדות שצריך לתקן
        </p>
      )}
      {state.status === "existing" && <FormAlert tone="info">{state.message}</FormAlert>}

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SubmitButton pendingText="שומרים…">{fits ? "לשמירת המקומות" : "להצטרפות לרשימת ההמתנה"}</SubmitButton>
        {fits && (
          <p className="text-sm text-ink-muted">
            נחזיק לכם את המקומות <span className="tnum">{holdHours}</span> שעות עד להשלמת התשלום.
          </p>
        )}
      </div>
    </form>
  );
}
