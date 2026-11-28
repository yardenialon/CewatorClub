# PNIMA website: project brief

This file is the single source of truth for building the PNIMA website. Read it fully before writing code. Where it says **TBD**, do not invent a value: use the placeholder given and list it in your final summary.

---

## 1. What PNIMA is

PNIMA (Hebrew: פנימה, "inward / come inside") is an intimate event-night brand in Ramat HaSharon, Israel. It runs inside an existing restaurant two nights a week.

- **Tagline:** כל ערב, סיפור אחר ("Every evening, a different story")
- **Format:** every evening is a numbered "story" (סיפור 01, סיפור 02, ...). Each story has its own theme, guest or artist, and a matching sharing menu.
- **Capacity:** 45 seats indoors. Scarcity is part of the brand: "45 אורחים בלבד".
- **Sundays:** public story nights (acoustic music, stand-up, philosophical salon, mentalism, guest conversations). Advance booking only.
- **Thursdays:** private closed events (birthdays, company evenings, launches). On Thursdays without a private booking, PNIMA may produce its own ticketed evening, which is published as a regular story.
- **Audience:** adults 35+, Ramat HaSharon and Herzliya, affluent, culturally engaged. The tone is warm and confident, never loud or salesy.
- **Owners:** Alon Yardeni and Yiftach. The brand is independent of the host restaurant and will move to another venue in the future. **Never mention the host restaurant's name anywhere on the site.**
- **Domain:** pnima.club

### Known schedule (seed data)

| Date | Day | What | Visibility |
|---|---|---|---|
| 2026-12-20 | Sunday | Pilot 1 | Invite-only (hidden from public listing, reachable by direct link) |
| 2026-12-27 | Sunday | Pilot 2 | Invite-only |
| 2026-12-31 | Thursday | New Year's Eve launch | **TBD**, not confirmed. Seed as draft, unpublished |
| 2027-01-03 onward | Sundays | Weekly public stories | Public |

---

## 2. Goals of the site

1. Let a visitor register for an upcoming story in under a minute, on a phone.
2. When a story is full, put the visitor on that story's waitlist automatically.
3. Collect private-event inquiries for Thursdays.
4. Let visitors join a general list ("tell me when new stories open") for Sundays, Thursdays, or both.
5. Give the two owners a simple admin to publish stories and manage registrations without touching code.

Almost all traffic will arrive from WhatsApp and Instagram links on mobile. Design mobile first.

---

## 3. Design language

The brand already has printed-style invitations. The site must look like the same family: a dark burgundy room lit by warm light, thin gold lines, an arch (a doorway) as the recurring shape.

### 3.1 Colour tokens

**Owners' decision (2026-11-28): use the identity board palette** — burgundy `#4A0012` as the room, cream `#F8F5ED` text, rose gold `#D8A48C` for story numbers and labels, warm gold `#D4A15A` for the inner frame and dividers. The live values are in `src/app/globals.css` (`:root`); the table below is the original eyeballed starting point, kept for history. Keep all colours in that one place.

**Dark theme (default, used for almost everything):**

| Token | Value | Use |
|---|---|---|
| `--bg` | `#2A0810` | Page background, deep oxblood |
| `--bg-deep` | `#1D050A` | Footer, overlays, vignette edges |
| `--surface` | `#3A0F18` | Cards, form panels |
| `--gold` | `#E3A67F` | Rose-gold accent: lines, headings accents, icons, buttons outline |
| `--gold-bright` | `#F6CFA8` | Hover and the "glow" highlight |
| `--ink` | `#F5EADD` | Primary text, warm cream |
| `--ink-muted` | `#C8AA9B` | Secondary text, captions |
| `--line` | `rgba(227,166,127,0.35)` | Hairlines and frames |

**Light theme (used only for the menu block inside a story page, optional):**

| Token | Value |
|---|---|
| `--paper` | `#F6EFE6` |
| `--paper-ink` | `#4E1120` |
| `--paper-accent` | `#B4694A` |

Semantic colours for form states (success, error, "sold out") must be separate from gold and readable on `--bg`.

### 3.2 Typography

- **One Hebrew typeface for the whole system** (owners' decision, 2026-11-28): the same high-contrast serif as the tagline in the logo, for headings, body, forms, admin and emails. The original tagline font is not yet identified; until it is, use Frank Ruhl Libre (400 body, 500 headings, 700 emphasis). Fallback: David, Times New Roman, serif. Swap it in one place (`src/app/layout.tsx`).
- **Latin wordmark "PNIMA":** a high-contrast serif (Cormorant Garamond or Bodoni Moda), uppercase, letter-spacing about `0.35em`. Used only for the brand name.
- Numbers in prices, times and seat counts use `font-variant-numeric: tabular-nums`.
- Body text 17 to 18px on mobile. Never set body text in gold; gold is for accents and short labels only.

### 3.3 Motifs and components

- **The arch.** A rounded-top rectangle (doorway). Use it for: the logo frame, the mask shape of story images, the outline of the primary story card. This is the signature element; use it sparingly and consistently.
- **Thin frame.** A 1px gold hairline inset about 16 to 24px from the edge of hero sections and cards, like the printed invitations.
- **Story label.** A small spaced line above every title: `סיפור 03 · ערב אקוסטי`. Number is always two digits.
- **Divider.** A short centred hairline, optionally with a small four-point star (✦) in the middle. Use the star as the bullet glyph in feature lists.
- **Warm glow.** A soft radial gradient of `--gold` at low opacity behind images or at the bottom of the arch. Subtle. No neon, no heavy outer glows on text.
- **Buttons.** Primary: gold outline with slightly chamfered or pill corners, cream text, fills with gold on hover and text turns `--bg`. Secondary: text link with gold underline.
- **Seat indicator.** Show remaining seats as text ("נשארו 6 מקומות מתוך 45"). When 10 or fewer remain, show it in `--gold-bright`. When full, show "הערב מלא · אפשר להצטרף לרשימת ההמתנה".
- **Photography.** Dark backgrounds, warm side light, shallow depth. Food shot on dark ceramic plates. Images are masked into an arch or fade into the background on one side.

### 3.4 Logo

The final logo is **not ready** (the monogram is being revised). Until an SVG is supplied in `/public/brand/`, render the brand as: an arch outline with the text wordmark `PNIMA` beneath it and the tagline under that. Build the header so swapping in an SVG later is a one-line change.

### 3.5 Do not

- No stock "event platform" look: no bright gradients, no rounded white cards on grey, no emoji.
- No pure black and no pure white.
- No carousels that auto-advance. No pop-ups on load.
- Motion (owners' decision, 2026-11-28/29; briefs in `docs/`): gentle fades, a slow glow, and **one** signature scroll scene on the home page — an arched door that swings inward on a left hinge and reveals the next evening (`src/components/motion/DoorScene.tsx`, layers in `globals.css` `.door*`; it replaced the earlier arch-expansion hero) — plus a single soft reveal of a menu photo. Native scroll only, no scroll hijacking, decorative motion pauses while a form is in use, keyboard users never need to finish the animation, and `prefers-reduced-motion` shows the open composition.
- **No names or photos of real artists or guests as placeholder content.** Use `[שם האורח]` and neutral imagery (an empty chair, a guitar, a table) until an artist is confirmed and has supplied an approved photo.
- No AI-generated likenesses of real people, ever.

---

## 4. Language and layout

- Hebrew only for v1. `<html lang="he" dir="rtl">`. Use CSS logical properties (`margin-inline`, `padding-inline`, `inset-inline`) so layout is correct in RTL.
- The wordmark, prices, times and phone numbers are LTR islands inside RTL text; wrap them so they do not reorder.
- Dates display as `יום ראשון, 20.12.2026`. Times in 24-hour format. Currency as `300 ₪`.
- Timezone for all event logic: `Asia/Jerusalem`.

---

## 5. Pages

### 5.1 Home `/`

1. **Hero:** arch, wordmark, tagline, one line of explanation, primary button "לסיפורים הקרובים".
   - Line: `ערבים אינטימיים ברמת השרון. 45 אורחים, שולחן אחד ארוך של אוכל טוב, וסיפור אחר בכל פעם.`
2. **Upcoming stories:** cards for the next published stories, soonest first. Each card: story label, title, date, price, seat status, button.
3. **How it works:** three short steps. `בוחרים סיפור` · `נרשמים ומשלמים מראש` · `מגיעים ב-19:30`.
4. **Thursdays:** short block that leads to the private-events page. `המקום שלכם לערב אחד. עד 45 אורחים, בימי חמישי.`
5. **Join the list:** inline form (see 6.4).
6. **FAQ:** parking, dress, dietary needs, cancellation, children, accessibility. Content **TBD**; build the component with 3 placeholder questions.
7. **Footer:** WhatsApp link, Instagram link, privacy policy, accessibility statement, terms.

### 5.2 Story page `/stories/[slug]`

- Story label, title, subtitle, description.
- Date, doors time, start time, area (Ramat HaSharon; full address only if `show_address` is true).
- What is included (list with ✦ bullets).
- Menu block (sections with dishes; a note field such as "התפריט עשוי להשתנות").
- Price per person and seat status.
- **Registration form** (see 6.1), or the waitlist form if the story is full, or a "closed" state if the date has passed.
- Invite-only stories are not listed anywhere and carry `noindex`.

### 5.3 Past stories `/stories`

Upcoming first, then an archive of past stories (label, title, date, one image). Past stories build the brand; they have no forms.

### 5.4 Private events `/private-events`

Explains the Thursday offer and shows an inquiry form (see 6.3). Copy:

- Title: `חמישי שלכם`
- Body: `ימי הולדת עגולים, ערבי צוות, השקות. סוגרים את המקום רק בשבילכם: עד 45 אורחים, תפריט שנבנה לערב, ואם רוצים גם מופע.`
- Terms shown: minimum 30 guests, deposit to hold the date. Exact prices are **TBD**; show "מ-300 ₪ לאורח" behind a config flag that defaults to off.

### 5.5 Legal pages

`/privacy`, `/terms`, `/accessibility`. Create the routes with clearly marked placeholder text; the owners will supply the wording.

### 5.6 Admin `/admin`

See section 8.

---

## 6. Forms and booking logic

### 6.1 Story registration

Fields: full name, mobile phone (Israeli format, validate and normalise to `+972`), email, number of guests (1 to 6, configurable per story), dietary notes (optional), consent checkboxes (see 6.5).

Flow:

1. On submit, check availability on the server inside a transaction.
2. If `confirmed seats + held seats + requested seats <= capacity`: create a registration with status `held` and a hold expiry (default 24 hours, configurable). Show the confirmation screen with payment instructions.
3. Otherwise: create a `waitlist` entry for that story with the requested party size and show the waitlist confirmation. Never partially seat a party.
4. Send a confirmation email in both cases.

Rules:

- Capacity is per story, default 45.
- One active registration per phone number per story. A second attempt shows the existing status instead of creating a duplicate.
- Availability must be race-safe: two people taking the last seats at the same moment must not overbook. Use a database transaction or row lock, not a client-side check.
- Holds that pass their expiry without being marked paid become `expired` and release their seats. Run this check lazily on each availability read and also on a schedule.
- Registration closes automatically at a configurable cutoff (default: 12:00 on the day of the event).

### 6.2 Payment (v1: manual)

There is **no online card payment in v1**. After registering, the guest sees a payment link or instructions stored per story (`payment_url`, `payment_note`), for example a Bit or PayBox link. An admin marks the registration as `paid`, which confirms the seats.

Build payment behind a small interface (`createPaymentIntent`, `confirmPayment`) so an Israeli payment provider can be added later without changing the booking logic. Provider is **TBD**; do not integrate one now.

### 6.3 Waitlist

- Ordered by creation time (first in, first out).
- When seats free up (cancellation or expired hold), nothing happens automatically in v1. The admin sees a "seats available, N people waiting" notice and clicks **Offer seat** on a waitlist entry.
- Offering converts the entry into a `held` registration with a fresh expiry and sends an email with the payment instructions. If the party is larger than the free seats, the admin sees a warning and can skip to the next entry that fits.

### 6.4 General list ("tell me first")

Fields: name, phone, email, interest (Sundays / Thursdays / both). Stored as subscribers. After submitting, show a button that opens the WhatsApp community link (`WHATSAPP_GROUP_URL`, **TBD**).

### 6.5 Private-event inquiry

Fields: name, phone, email, preferred Thursday date (date picker limited to Thursdays), number of guests (30 to 45), type of event (birthday / company / launch / other), free text. Stored as an inquiry with status `new`. Sends an email to the owners.

### 6.6 Consent (required)

- Checkbox, **unchecked by default**, required: agreement to the terms and privacy policy.
- Separate checkbox, **unchecked by default**, optional: agreement to receive updates about future evenings by WhatsApp, SMS and email. Store the consent value, timestamp and the exact wording shown. Marketing messages may only go to people who ticked it.
- Every marketing email includes an unsubscribe link.

---

## 7. Data model

Suggested tables (adjust names to the stack, keep the fields):

**stories**: `id`, `number` (int, shown as two digits), `slug`, `title`, `subtitle`, `category_label` (e.g. ערב אקוסטי), `description`, `date`, `doors_time`, `start_time`, `day_type` (`sunday` | `thursday`), `capacity` (default 45), `price_ils`, `max_party_size`, `included` (list), `menu` (JSON: sections with dishes), `menu_note`, `image`, `payment_url`, `payment_note`, `visibility` (`draft` | `invite_only` | `public`), `registration_cutoff`, `show_address`, timestamps.

**registrations**: `id`, `story_id`, `name`, `phone`, `email`, `party_size`, `dietary_notes`, `status` (`held` | `paid` | `cancelled` | `expired`), `hold_expires_at`, `consent_terms_at`, `consent_marketing`, `consent_marketing_at`, `admin_note`, timestamps.

**waitlist_entries**: `id`, `story_id`, `name`, `phone`, `email`, `party_size`, `status` (`waiting` | `offered` | `converted` | `removed`), `consent_*`, timestamps.

**subscribers**: `id`, `name`, `phone`, `email`, `interest` (`sunday` | `thursday` | `both`), `consent_marketing`, `consent_marketing_at`, `unsubscribed_at`, timestamps.

**inquiries**: `id`, `name`, `phone`, `email`, `preferred_date`, `guests`, `event_type`, `message`, `status` (`new` | `in_progress` | `booked` | `declined`), `admin_note`, timestamps.

Seats taken for a story = sum of `party_size` where status is `paid`, plus `held` where `hold_expires_at` is in the future.

---

## 8. Admin

Protected by login; exactly two admin users (emails from env). No public sign-up.

- **Stories:** create, edit, duplicate, change visibility. Editing the menu must be possible without code (simple repeating fields: section title, dishes).
- **Story dashboard:** seats paid / held / free, list of registrations with status, actions: mark paid, cancel, extend hold, add a registration manually (for people who booked by phone). Waitlist list with **Offer seat** and **Remove**.
- **Door list:** a print-friendly, phone-friendly list for the evening: name, party size, dietary notes, checkbox for arrival.
- **Inquiries:** list with status and notes.
- **Subscribers:** list, filter by interest.
- **Export:** CSV export on every list (UTF-8 with BOM so Hebrew opens correctly in Excel).

---

## 9. Notifications

Transactional email in Hebrew, RTL, in the brand look (dark background, gold line, wordmark):

1. Registration received, with payment instructions and hold deadline.
2. Payment confirmed: date, doors time, party size, address, parking note.
3. Added to waitlist.
4. Seat offered from waitlist, with deadline.
5. Hold expired.
6. To owners: new registration (digest-friendly), new inquiry (immediate).

WhatsApp in v1 is only click-to-chat links (`https://wa.me/<number>?text=...`), in the admin next to each person and on the public site as a contact button. No WhatsApp API integration.

---

## 10. Tech stack

Defaults, unless the repository already contains something else:

- **Framework:** Next.js (App Router) with TypeScript.
- **Styling:** Tailwind CSS with the tokens from section 3 defined once in the theme.
- **Database and auth:** Supabase (Postgres, row-level security on, admin auth by email).
- **Email:** Resend, or any provider behind a single `sendEmail` function.
- **Hosting:** Vercel, domain `pnima.club`.
- **Fonts:** self-hosted via `next/font` (Frank Ruhl Libre, Assistant, Cormorant Garamond).

Check the current official documentation for each of these before using an API; do not rely on remembered versions.

Requirements:

- All booking writes go through server actions or route handlers with server-side validation (zod or equivalent). Never trust client-side seat counts.
- Secrets only in environment variables; provide `.env.example`.
- Rate-limit the public forms and add a honeypot field against bots.
- Lighthouse mobile: performance 90+, accessibility 95+.
- SEO: per-story Open Graph image and title so links look good when shared on WhatsApp. This matters more than search ranking.
- Analytics: privacy-friendly page and conversion events (view story, start form, registered, waitlisted). Provider **TBD**; leave a thin wrapper.

---

## 11. Accessibility and legal

- Target WCAG 2.1 AA: contrast of cream on burgundy must pass, visible focus states in gold, full keyboard operation, labels on every field, errors announced and written in plain Hebrew.
- An accessibility statement page and a privacy policy are needed for an Israeli site that collects personal details. Create the pages; the owners will confirm the legal wording with their advisor.
- Store only the personal data listed in section 7. No tracking pixels in v1.

---

## 12. Out of scope for v1

Online card payment, user accounts for guests, English version, automatic waitlist promotion, WhatsApp API, seat maps or table selection, gift vouchers, blog.

---

## 13. Open items (TBD, owners to supply)

| Item | Placeholder to use |
|---|---|
| Final logo SVG | Text wordmark inside an arch |
| Venue address and parking note | `כתובת מדויקת תישלח באישור ההרשמה` |
| Standard price and drinks model | `price_ils` per story, no default text about drinks |
| Payment link per story | Empty; show "פרטי התשלום יישלחו בוואטסאפ" |
| WhatsApp number and community link | Env vars, buttons hidden when empty |
| Instagram handle | Env var, hidden when empty |
| Confirmed artists, their photos and bios | `[שם האורח]`, neutral imagery |
| FAQ, terms, privacy, accessibility wording | Marked placeholder text |
| New Year's Eve event (2026-12-31) | Draft story, unpublished |
| Real photography | Neutral dark placeholders, no AI likenesses of people |

---

## 14. Build order

1. Project setup, theme tokens, fonts, RTL shell, header and footer.
2. Data model, migrations, seed with the two pilot stories (invite-only) and one sample public story.
3. Home page and story page, static from seed data.
4. Registration, hold and waitlist logic with tests for: last seats race, party larger than remaining seats, duplicate phone, hold expiry, cutoff.
5. Admin: stories, story dashboard, door list, exports.
6. Emails.
7. Private events page and inquiries; general list.
8. Legal page shells, SEO and Open Graph, accessibility pass, performance pass.

After each step, run the type check, lint and tests, and report what was built and which TBD items it touched.

## 15. Definition of done for v1

- A visitor on a phone can register for a story or land on its waitlist, and receives the correct email.
- A story can never hold more than its capacity in `paid` plus active `held` seats.
- An owner can create a story, mark payments, offer a waitlist seat and print the door list without developer help.
- No real person's name or image appears anywhere unless supplied by the owners.
- All text is Hebrew, RTL renders correctly, and nothing references the host restaurant.
