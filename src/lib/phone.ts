/**
 * Israeli phone numbers → E.164 (+972…).
 * Accepts 050-1234567, 0501234567, +972 50 123 4567, 972501234567, 02-1234567.
 */
export function normalizeIsraeliPhone(input: string): string | null {
  let digits = input.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  if (!/^\d+$/.test(digits)) return null;
  if (digits.startsWith("00972")) digits = digits.slice(5);
  else if (digits.startsWith("972")) digits = digits.slice(3);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  else return null;
  if (digits.startsWith("0")) digits = digits.slice(1); // +972 0501234567
  // Mobile: 5X + 7 digits (9 total). Landline: 2/3/4/8/9 + 7 digits (8 total). 7X VoIP: 9 total.
  if (/^5\d{8}$/.test(digits) || /^7\d{8}$/.test(digits) || /^[23489]\d{7}$/.test(digits)) {
    return `+972${digits}`;
  }
  return null;
}

export function isMobile(e164: string): boolean {
  return /^\+9725\d{8}$/.test(e164);
}

/** +972501234567 → 050-123-4567 for display. */
export function formatPhoneLocal(e164: string): string {
  const local = "0" + e164.replace(/^\+972/, "");
  if (local.length === 10) return `${local.slice(0, 3)}-${local.slice(3, 6)}-${local.slice(6)}`;
  return local;
}

/** For wa.me links: digits only. */
export function phoneDigits(e164: string): string {
  return e164.replace(/\D/g, "");
}
