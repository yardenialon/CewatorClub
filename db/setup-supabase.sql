-- PNIMA: one-time database setup for Supabase.
-- Paste the whole file into Supabase → SQL Editor → Run. Safe to run more than once.
-- Generated from db/migrations/001_init.sql and scripts/seed.ts (stories only, no demo bookings).

begin;

-- PNIMA: initial schema
-- Runs on Supabase Postgres in production and on any Postgres 15+ locally.

create extension if not exists pgcrypto;

-- ───────────────────────── stories ─────────────────────────
create table if not exists stories (
  id                  uuid primary key default gen_random_uuid(),
  number              int  not null unique check (number >= 0),
  slug                text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title               text not null,
  subtitle            text,
  guest_name          text,                 -- '[שם האורח]' until confirmed
  category_label      text not null,        -- e.g. ערב אקוסטי
  teaser              text,                 -- short hook / quote
  description         text not null default '',
  date                date not null,
  doors_time          time not null default '19:30',
  start_time          time not null default '20:15',
  day_type            text not null check (day_type in ('sunday', 'thursday')),
  capacity            int  not null default 45 check (capacity > 0),
  price_ils           int  not null default 0 check (price_ils >= 0),
  max_party_size      int  not null default 6 check (max_party_size between 1 and 12),
  included            jsonb not null default '[]'::jsonb,   -- string[]
  menu                jsonb not null default '[]'::jsonb,   -- {title, dishes: string[], boxed?: boolean}[]
  menu_subtitle       text,                 -- e.g. טאפסים למרכז השולחן
  menu_note           text,
  image               text,                 -- path or URL of an approved image
  illustration        text not null default 'table', -- neutral line illustration fallback
  payment_url         text,
  payment_note        text,
  visibility          text not null default 'draft' check (visibility in ('draft', 'invite_only', 'public')),
  registration_cutoff timestamptz,          -- null = 12:00 Asia/Jerusalem on the event day
  hold_hours          int not null default 24 check (hold_hours between 1 and 168),
  show_address        boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index if not exists stories_date_idx on stories (date);

-- ───────────────────────── registrations ─────────────────────────
create table if not exists registrations (
  id                    uuid primary key default gen_random_uuid(),
  story_id              uuid not null references stories (id) on delete restrict,
  reference             text not null unique,       -- shown to guest, e.g. P03-4821
  token                 text not null unique,       -- unguessable link /booking/[token]
  name                  text not null,
  phone                 text not null,              -- +972…
  email                 text not null,
  party_size            int  not null check (party_size between 1 and 12),
  dietary_notes         text,
  status                text not null check (status in ('held', 'paid', 'cancelled', 'expired')),
  hold_expires_at       timestamptz,
  paid_at               timestamptz,
  cancelled_at          timestamptz,
  arrived_at            timestamptz,
  source                text not null default 'web' check (source in ('web', 'admin', 'waitlist')),
  consent_terms_at      timestamptz,
  consent_marketing     boolean not null default false,
  consent_marketing_at  timestamptz,
  consent_text          text,                       -- exact wording shown
  admin_note            text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists registrations_story_idx on registrations (story_id, status);
-- one active registration per phone per story
create unique index if not exists registrations_active_phone_uniq
  on registrations (story_id, phone) where status in ('held', 'paid');

-- ───────────────────────── waitlist ─────────────────────────
create table if not exists waitlist_entries (
  id                    uuid primary key default gen_random_uuid(),
  story_id              uuid not null references stories (id) on delete restrict,
  name                  text not null,
  phone                 text not null,
  email                 text not null,
  party_size            int  not null check (party_size between 1 and 12),
  dietary_notes         text,
  status                text not null default 'waiting' check (status in ('waiting', 'offered', 'converted', 'removed')),
  registration_id       uuid references registrations (id),
  consent_terms_at      timestamptz,
  consent_marketing     boolean not null default false,
  consent_marketing_at  timestamptz,
  consent_text          text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index if not exists waitlist_story_idx on waitlist_entries (story_id, status, created_at);
create unique index if not exists waitlist_active_phone_uniq
  on waitlist_entries (story_id, phone) where status in ('waiting', 'offered');

-- ───────────────────────── subscribers ─────────────────────────
create table if not exists subscribers (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  phone                 text not null unique,
  email                 text not null,
  interest              text not null check (interest in ('sunday', 'thursday', 'both')),
  consent_marketing     boolean not null default false,
  consent_marketing_at  timestamptz,
  consent_text          text,
  unsubscribe_token     text not null unique default encode(gen_random_bytes(18), 'hex'),
  unsubscribed_at       timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ───────────────────────── private-event inquiries ─────────────────────────
create table if not exists inquiries (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  phone           text not null,
  email           text not null,
  preferred_date  date,
  guests          int not null check (guests between 1 and 200),
  event_type      text not null check (event_type in ('birthday', 'company', 'launch', 'other')),
  message         text,
  status          text not null default 'new' check (status in ('new', 'in_progress', 'booked', 'declined')),
  admin_note      text,
  consent_terms_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ───────────────────────── operational ─────────────────────────
create table if not exists email_log (
  id          uuid primary key default gen_random_uuid(),
  to_address  text not null,
  subject     text not null,
  template    text not null,
  html        text not null,
  provider    text not null,
  status      text not null check (status in ('sent', 'logged', 'failed')),
  error       text,
  created_at  timestamptz not null default now()
);

create table if not exists audit_log (
  id          bigserial primary key,
  actor       text not null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  details     jsonb,
  created_at  timestamptz not null default now()
);

create table if not exists rate_limit_hits (
  key         text not null,
  created_at  timestamptz not null default now()
);
create index if not exists rate_limit_hits_idx on rate_limit_hits (key, created_at);

-- Row level security: the site talks to the database only from the server
-- (direct connection as the table owner). Enabling RLS with no policies means
-- Supabase's public anon/authenticated API roles can read or write nothing.
alter table stories           enable row level security;
alter table registrations     enable row level security;
alter table waitlist_entries  enable row level security;
alter table subscribers       enable row level security;
alter table inquiries         enable row level security;
alter table email_log         enable row level security;
alter table audit_log         enable row level security;
alter table rate_limit_hits   enable row level security;

create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now());
insert into schema_migrations (name) values ('001_init.sql') on conflict do nothing;

-- Story photography for the scroll experience.
-- image_position: CSS object-position focal point for the guest portrait (keeps the face in frame).
-- menu_images: up to four approved dish/drink photos shown at the edges of "תפריט הערב".
alter table stories add column if not exists image_position text not null default '50% 30%';
alter table stories add column if not exists image_alt text;
alter table stories add column if not exists menu_images jsonb not null default '[]'::jsonb;
insert into schema_migrations (name) values ('002_story_images.sql') on conflict do nothing;

-- Seed: the known schedule
insert into stories (id, number, slug, title, subtitle, guest_name, category_label, teaser, description, date, doors_time, start_time, day_type, capacity, price_ils, max_party_size, included, menu, menu_subtitle, menu_note, image, illustration, payment_url, payment_note, visibility, registration_cutoff, hold_hours, show_address, created_at, updated_at) VALUES ('19b5d412-6bc0-4dd5-8796-e66a64f0f01c', 1, 'bein-hamitarim', 'בין המיתרים', NULL, '[שם האורח]', 'ערב אקוסטי', 'גיטרה אקוסטית, כמה צעדים מהכיסא שלכם.', 'ערב של שירים וסיפורים מאחורי הקלעים: איך נולד שיר, מה קרה באולפן, ומה לא נכנס לאלבום.

הערב הראשון של פנימה, בהזמנה אישית.', '2026-12-20', '19:30:00', '20:15:00', 'sunday', 45, 300, 6, '["הופעה אקוסטית מקרוב", "תפריט שרינג למרכז השולחן", "בר חופשי"]', '[{"title": "פתיחה לשולחן", "dishes": ["פוקאצ׳ה חמה, חמאה מוקצפת, שמן זית וזיתים מתובלים"]}, {"title": "מנות שרינג", "dishes": ["בוראטה קרמית עם עגבניות צבעוניות, בזיליקום ופיסטוק", "קרודו דג ים עם ויניגרט הדרים ושמן עשבים", "ארנצ׳יני פטריות וכמהין עם איולי לימון", "ניוקי חמאת מרווה עם פטריות צלויות ופרמזן", "סלט עלים ועשבי תיבול בוויניגרט עדין"]}, {"title": "סיום מתוק", "dishes": ["טירמיסו אישי / פנה קוטה וניל"]}, {"boxed": true, "title": "בר חופשי", "dishes": ["קוקטייל קבלת פנים של PNIMA", "יינות לבן · אדום · רוזה", "אפרול שפריץ · נגרוני · ג׳ין וטוניק", "בירה · וודקה · ג׳ין · וויסקי", "שתייה קלה · סודה · מים · אספרסו"]}]', 'תפריט שרינג מוקפד · פיוז׳ן עכשווי', 'התפריט עשוי להשתנות בהתאם לעונה ולזמינות חומרי הגלם.', NULL, 'guitar', NULL, NULL, 'invite_only', NULL, 24, false, '2026-11-28 14:36:31.801634+00', '2026-11-28 14:36:31.801634+00') on conflict (slug) do nothing;

insert into stories (id, number, slug, title, subtitle, guest_name, category_label, teaser, description, date, doors_time, start_time, day_type, capacity, price_ils, max_party_size, included, menu, menu_subtitle, menu_note, image, illustration, payment_url, payment_note, visibility, registration_cutoff, hold_hours, show_address, created_at, updated_at) VALUES ('9de01383-4b55-40a8-b328-ccd188f7df9f', 2, 'mi-hayitem-mazminim', 'את מי הייתם מזמינים לשולחן?', NULL, '[שם האורח]', 'ערב פילוסופי', 'כיסא אחד נשאר פנוי.', 'כל אורח כותב את שמו של אדם שהיה רוצה לפגוש, ואת השאלה הראשונה שהיה שואל אותו. מכאן מתחילה השיחה.

סלון פילוסופי סביב שולחן אחד, בהזמנה אישית.', '2026-12-27', '19:30:00', '20:15:00', 'sunday', 45, 300, 6, '["שיחה פתוחה סביב השולחן", "טאפסים למרכז השולחן", "משקה פתיחה לבחירה"]', '[]', 'טאפסים למרכז השולחן', 'התפריט ייחשף בקרוב.', NULL, 'chair', NULL, NULL, 'invite_only', NULL, 24, false, '2026-11-28 14:36:31.805941+00', '2026-11-28 14:36:31.805941+00') on conflict (slug) do nothing;

insert into stories (id, number, slug, title, subtitle, guest_name, category_label, teaser, description, date, doors_time, start_time, day_type, capacity, price_ils, max_party_size, included, menu, menu_subtitle, menu_note, image, illustration, payment_url, payment_note, visibility, registration_cutoff, hold_hours, show_address, created_at, updated_at) VALUES ('86819433-588d-44c9-a5d4-f7537ab9c7d9', 3, 'hakol-baton', 'הכול בטון.', NULL, '[שם האורח]', 'ערב נשים', '״אני כבר בדרך.״', 'תגידי את זה כשאת באמת בדרך. ועכשיו כשאת עדיין במיטה.

מפגש קומי על הרגע שבו משפט יומיומי מקבל קול, ודמות נכנסת לחדר. משפטים שהקהל מביא הם נקודת הפתיחה.', '2027-01-03', '19:30:00', '20:15:00', 'sunday', 45, 300, 6, '["מפגש קומי מקרוב", "טאפסים למרכז השולחן", "קוקטייל פתיחה"]', '[{"boxed": true, "title": "מרימות כוס", "dishes": ["ג׳ין, לימון ולואיזה · כוס יין · סודה עם אגס וג׳ינג׳ר", "משקה אחד כלול. משקאות נוספים בתשלום."]}, {"title": "עד שכולן מתיישבות", "dishes": ["לחם מחמצת חם, פלפלים קלויים ולבנה", "עלי אנדיב עם אגס, אגוזי לוז וויניגרט חרדל"]}, {"title": "חם למרכז השולחן", "dishes": ["תפוחי אדמה מעוכים ופריכים עם איולי שום צלוי", "נתחי לברק צרובים עם סלט עשבים ולימון"]}, {"title": "מילה מתוקה לסיום", "dishes": ["קרם שוקולד מריר, שמן זית ושברי שומשום מקורמל"]}]', 'טאפסים למרכז השולחן', 'תפריט מוצע. התפריט עשוי להשתנות.', NULL, 'microphone', NULL, NULL, 'public', NULL, 24, false, '2026-11-28 14:36:31.807875+00', '2026-11-28 14:36:31.807875+00') on conflict (slug) do nothing;

insert into stories (id, number, slug, title, subtitle, guest_name, category_label, teaser, description, date, doors_time, start_time, day_type, capacity, price_ils, max_party_size, included, menu, menu_subtitle, menu_note, image, illustration, payment_url, payment_note, visibility, registration_cutoff, hold_hours, show_address, created_at, updated_at) VALUES ('56cb1c90-29d0-4321-8a09-36afc6e338d7', 4, 'habchira-harishona', 'הבחירה הראשונה', NULL, '[שם האורח]', 'ערב מנטליזם', 'עיגול, משולש או ריבוע. בחרו צורה ושמרו אותה לעצמכם.', 'מה משך לכם את העין, ומתי בדיוק החלטתם?

מנטליזם מקרוב, סביב שולחן אחד, עם מי שיושב לידכם.', '2027-01-10', '19:30:00', '20:15:00', 'sunday', 45, 300, 6, '["מנטליזם מקרוב", "טאפסים למרכז השולחן", "משקה פתיחה לבחירה"]', '[{"title": "פתיחה לשולחן", "dishes": ["מחמצת חמה, שמן זית וקרם שעועית לבנה עם שום צלוי"]}, {"title": "מנות לחלוקה", "dishes": ["לברק נא עם מלפפון, אשכולית אדומה ושמן שמיר", "ריבועי פולנטה צרובים עם פטריות ותימין", "כרובית צלויה עם טחינה לימונית ושקדים קלויים"]}, {"title": "סיום מתוק", "dishes": ["טארט שוקולד מריר, מלח ים ושבר שומשום מקורמל"]}, {"boxed": true, "title": "משקה פתיחה לבחירה", "dishes": ["ג׳ין, אשכולית ורוזמרין", "כוס יין", "סודה עם ליים ונענע"]}]', 'טאפסים למרכז השולחן', 'משקאות נוספים בתשלום. מידע על אלרגנים מתקבל מהמטבח.', NULL, 'shapes', NULL, NULL, 'public', NULL, 24, false, '2026-11-28 14:36:31.809218+00', '2026-11-28 14:36:31.809218+00') on conflict (slug) do nothing;

insert into stories (id, number, slug, title, subtitle, guest_name, category_label, teaser, description, date, doors_time, start_time, day_type, capacity, price_ils, max_party_size, included, menu, menu_subtitle, menu_note, image, illustration, payment_url, payment_note, visibility, registration_cutoff, hold_hours, show_address, created_at, updated_at) VALUES ('3f03217e-4f47-4d3d-82d4-e166d85c594d', 5, 'erev-hashaka', 'ערב ההשקה', NULL, NULL, 'סוף השנה', '[טיוטה] ערב ההשקה של סוף השנה. טרם אושר.', '[טיוטה] פרטי הערב יתעדכנו לאחר אישור.', '2026-12-31', '19:30:00', '20:15:00', 'thursday', 45, 0, 6, '[]', '[]', NULL, NULL, NULL, 'glass', NULL, NULL, 'draft', NULL, 24, false, '2026-11-28 14:36:31.810708+00', '2026-11-28 14:36:31.810708+00') on conflict (slug) do nothing;

commit;
