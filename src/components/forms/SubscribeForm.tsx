"use client";

import { useActionState, useEffect } from "react";
import { subscribeAction, type FormState } from "@/app/actions";
import { ConsentFields, FormAlert, Honeypot, SubmitButton, TextField } from "./Fields";
import { track } from "@/lib/analytics";

const initial: FormState = { status: "idle" };

export function SubscribeForm({ whatsappGroupUrl }: { whatsappGroupUrl: string | null }) {
  const [state, action] = useActionState(subscribeAction, initial);
  const errors = state.status === "error" ? state.errors : {};
  const values = state.status === "error" ? state.values : undefined;

  useEffect(() => {
    if (state.status === "ok") track("subscribed");
  }, [state.status]);

  if (state.status === "ok") {
    return (
      <div className="fade-in flex flex-col items-center gap-5 py-4 text-center" role="status">
        <p className="font-display text-2xl">רשמנו אתכם. תשמעו מאיתנו ראשונים.</p>
        {whatsappGroupUrl && (
          <a href={whatsappGroupUrl} className="btn" target="_blank" rel="noopener noreferrer">
            להצטרפות לקהילת הוואטסאפ
          </a>
        )}
      </div>
    );
  }

  return (
    <form action={action} noValidate className="relative flex flex-col gap-5">
      <Honeypot />
      <fieldset>
        <legend className="mb-3 text-[0.95rem] font-semibold">מה מעניין אתכם?</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">
          {[
            ["sunday", "ערבי ראשון"],
            ["thursday", "חמישי פרטי"],
            ["both", "שניהם"],
          ].map(([v, l]) => (
            <label key={v} className="relative">
              <input
                type="radio"
                name="interest"
                value={v}
                defaultChecked={(values?.interest ?? "both") === v}
                className="peer sr-only"
              />
              <span className="flex min-h-12 cursor-pointer items-center justify-center border border-line px-2 text-center text-[0.95rem] transition-colors peer-checked:border-gold-bright peer-checked:bg-gold peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold-bright hover:border-gold">
                {l}
              </span>
            </label>
          ))}
        </div>
        {errors.interest && <p className="mt-1 text-sm text-err">{errors.interest}</p>}
      </fieldset>
      <div key={values ? JSON.stringify(values) : "fresh"} className="grid gap-5 sm:grid-cols-3">
        <TextField name="name" label="שם" autoComplete="name" defaultValue={values?.name} error={errors.name} />
        <TextField name="phone" label="טלפון" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" defaultValue={values?.phone} error={errors.phone} />
        <TextField name="email" label="אימייל" type="email" autoComplete="email" dir="ltr" defaultValue={values?.email} error={errors.email} />
      </div>
      <ConsentFields errors={errors} values={values} />
      {state.status === "error" && state.message && <FormAlert tone="error">{state.message}</FormAlert>}
      <div>
        <SubmitButton>עדכנו אותי ראשון</SubmitButton>
      </div>
    </form>
  );
}
