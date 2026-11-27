"use client";

import { useActionState } from "react";
import { requestLoginLink, type LoginState } from "./actions";
import { FormAlert, SubmitButton } from "@/components/forms/Fields";

export function LoginForm() {
  const [state, action] = useActionState<LoginState, FormData>(requestLoginLink, { status: "idle" });
  if (state.status === "sent") {
    return (
      <div className="flex flex-col gap-4">
        <FormAlert tone="ok">אם הכתובת מורשית, נשלח אליה קישור כניסה. הקישור בתוקף ל-15 דקות.</FormAlert>
        {state.devLink && (
          <a href={state.devLink} className="link text-sm">
            מצב פיתוח (אין ספק מיילים): כניסה ישירה
          </a>
        )}
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-4">
      <label htmlFor="email" className="font-semibold">
        אימייל
      </label>
      <input id="email" name="email" type="email" dir="ltr" autoComplete="email" required className="field-input text-end" />
      {state.status === "error" && <FormAlert tone="error">{state.message}</FormAlert>}
      <SubmitButton>שלחו לי קישור כניסה</SubmitButton>
    </form>
  );
}
