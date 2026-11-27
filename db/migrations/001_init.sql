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
