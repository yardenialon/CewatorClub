import { describe, expect, it } from "vitest";
import { formatPhoneLocal, normalizeIsraeliPhone } from "../src/lib/phone";
import { formatDateLong, formatPrice, storyNumber } from "../src/lib/format";
import { toCsv } from "../src/lib/csv";
import { rtl } from "../src/lib/og";
import { inquirySchema, registrationSchema } from "../src/lib/validation";

describe("phone", () => {
  it.each([
    ["050-1234567", "+972501234567"],
    ["0501234567", "+972501234567"],
    ["+972 50 123 4567", "+972501234567"],
    ["972501234567", "+972501234567"],
    ["+972-0501234567", "+972501234567"],
    ["03-1234567", "+97231234567"],
  ])("%s → %s", (input, out) => expect(normalizeIsraeliPhone(input)).toBe(out));
  it.each(["12345", "050-12345", "+1 415 555 1234", "abc"])("rejects %s", (v) => expect(normalizeIsraeliPhone(v)).toBeNull());
  it("formats for display", () => expect(formatPhoneLocal("+972501234567")).toBe("050-123-4567"));
});

describe("format", () => {
  it("dates in Hebrew", () => expect(formatDateLong("2026-12-20")).toBe("יום ראשון, 20.12.2026"));
  it("prices", () => expect(formatPrice(300)).toBe("300 ₪"));
  it("story numbers are two digits", () => expect(storyNumber(3)).toBe("03"));
});

describe("csv", () => {
  it("adds a BOM, quotes and neutralises formulas", () => {
    const csv = toCsv(["שם"], [["=HYPERLINK()"], ['a,"b"']]);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain("'=HYPERLINK()");
    expect(csv).toContain('"a,""b"""');
  });
});

describe("og bidi", () => {
  it("reverses Hebrew runs and keeps numbers", () => expect(rtl("סיפור 04 · ערב")).toBe("ברע · 04 רופיס"));
});

describe("validation", () => {
  const base = { slug: "x", name: "דנה כהן", phone: "050-1234567", email: "A@B.co", partySize: "2", consentTerms: "on" };
  it("normalises a valid registration", () => {
    const r = registrationSchema.parse(base);
    expect(r).toMatchObject({ phone: "+972501234567", email: "a@b.co", partySize: 2, consentTerms: true, consentMarketing: false });
  });
  it("requires the terms checkbox", () => {
    expect(registrationSchema.safeParse({ ...base, consentTerms: undefined }).success).toBe(false);
  });
  it("limits private events to Thursdays and 30-45 guests", () => {
    const q = { name: "דנה כהן", phone: "0501234567", email: "a@b.co", guests: "35", eventType: "birthday", consentTerms: "on" };
    expect(inquirySchema.safeParse({ ...q, preferredDate: "2027-01-07" }).success).toBe(true); // Thursday
    expect(inquirySchema.safeParse({ ...q, preferredDate: "2027-01-08" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...q, guests: "20" }).success).toBe(false);
  });
});
