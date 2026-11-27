"use client";

import Link from "next/link";
import { useFormStatus } from "react-dom";
import { CONSENT_MARKETING_TEXT } from "@/lib/validation";

export function Field({
  name,
  label,
  error,
  hint,
  className = "",
  children,
}: {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => React.ReactNode;
}) {
  const id = `f-${name}`;
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={id} className="text-[0.95rem] font-semibold text-ink">
        {label}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-err`} className="text-sm text-err">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField(props: {
  name: string;
  label: string;
  error?: string;
  hint?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  defaultValue?: string;
  required?: boolean;
  dir?: "ltr" | "rtl" | "auto";
  placeholder?: string;
  className?: string;
  min?: string;
  max?: string;
}) {
  const { name, label, error, hint, className, ...rest } = props;
  return (
    <Field name={name} label={label} error={error} hint={hint} className={className}>
      {(a) => <input name={name} className={`field-input ${rest.dir === "ltr" ? "text-end" : ""}`} {...rest} {...a} />}
    </Field>
  );
}

export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
      <label>
        אתר החברה
        <input type="text" name="company_website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}

export function ConsentFields({ errors, values, marketing = true }: { errors: Record<string, string>; values?: Record<string, string>; marketing?: boolean }) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">אישורים</legend>
      <div>
        <label className="flex items-start gap-3 text-[0.95rem] leading-relaxed">
          <input
            type="checkbox"
            name="consentTerms"
            className="check"
            required
            defaultChecked={values?.consentTerms === "on"}
            aria-invalid={errors.consentTerms ? true : undefined}
            aria-describedby={errors.consentTerms ? "consentTerms-err" : undefined}
          />
          <span>
            קראתי ואני מסכים/ה ל
            <Link href="/terms" className="link" target="_blank">
              תנאי השימוש
            </Link>{" "}
            ול
            <Link href="/privacy" className="link" target="_blank">
              מדיניות הפרטיות
            </Link>
            <span className="text-gold"> *</span>
          </span>
        </label>
        {errors.consentTerms && (
          <p id="consentTerms-err" className="ms-9 mt-1 text-sm text-err">
            {errors.consentTerms}
          </p>
        )}
      </div>
      {marketing && (
        <label className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-ink-muted">
          <input type="checkbox" name="consentMarketing" className="check" defaultChecked={values?.consentMarketing === "on"} />
          <span>{CONSENT_MARKETING_TEXT} (לא חובה)</span>
        </label>
      )}
    </fieldset>
  );
}

export function SubmitButton({ children, pendingText = "שולחים…", className = "" }: { children: React.ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`btn btn-solid w-full sm:w-auto ${className}`} disabled={pending} aria-disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}

export function FormAlert({ tone, children }: { tone: "error" | "ok" | "info"; children: React.ReactNode }) {
  const styles = {
    error: "border-err/50 bg-[var(--err-bg)] text-err",
    ok: "border-ok/50 bg-[var(--ok-bg)] text-ok",
    info: "border-line bg-surface/60 text-ink",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`border px-4 py-3 text-[0.95rem] ${styles}`}>
      {children}
    </div>
  );
}
