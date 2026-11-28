export interface Queryable {
  query<R = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: R[]; rowCount: number | null }>;
}
export type TxRunner = <T>(fn: (client: Queryable) => Promise<T>) => Promise<T>;

export type Visibility = "draft" | "invite_only" | "public";
export type DayType = "sunday" | "thursday";
export type RegistrationStatus = "held" | "paid" | "cancelled" | "expired";
export type WaitlistStatus = "waiting" | "offered" | "converted" | "removed";
export type Interest = "sunday" | "thursday" | "both";
export type InquiryStatus = "new" | "in_progress" | "booked" | "declined";
export type EventType = "birthday" | "company" | "launch" | "other";

export interface MenuSection {
  title: string;
  dishes: string[];
  /** Rendered as a framed title, like "בר חופשי" on the printed menu. */
  boxed?: boolean;
}

export interface Story {
  id: string;
  number: number;
  slug: string;
  title: string;
  subtitle: string | null;
  guest_name: string | null;
  category_label: string;
  teaser: string | null;
  description: string;
  date: string; // YYYY-MM-DD
  doors_time: string;
  start_time: string;
  day_type: DayType;
  capacity: number;
  price_ils: number;
  max_party_size: number;
  included: string[];
  menu: MenuSection[];
  menu_subtitle: string | null;
  menu_note: string | null;
  image: string | null;
  /** CSS object-position for the portrait, e.g. "35% 25%" */
  image_position: string;
  image_alt: string | null;
  /** Approved dish/drink photos for the menu edges (max 4) */
  menu_images: string[];
  illustration: string;
  payment_url: string | null;
  payment_note: string | null;
  visibility: Visibility;
  registration_cutoff: Date | null;
  hold_hours: number;
  show_address: boolean;
  created_at: Date;
  updated_at: Date;
  // computed in SQL
  cutoff_at: Date;
  starts_at: Date;
}

export interface Seats {
  capacity: number;
  paid: number;
  held: number;
  taken: number;
  free: number;
  waiting: number;
}

export type StoryState = "open" | "full" | "closed" | "past";

export interface Registration {
  id: string;
  story_id: string;
  reference: string;
  token: string;
  name: string;
  phone: string;
  email: string;
  party_size: number;
  dietary_notes: string | null;
  status: RegistrationStatus;
  hold_expires_at: Date | null;
  paid_at: Date | null;
  cancelled_at: Date | null;
  arrived_at: Date | null;
  source: "web" | "admin" | "waitlist";
  consent_terms_at: Date | null;
  consent_marketing: boolean;
  consent_marketing_at: Date | null;
  consent_text: string | null;
  admin_note: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface WaitlistEntry {
  id: string;
  story_id: string;
  name: string;
  phone: string;
  email: string;
  party_size: number;
  dietary_notes: string | null;
  status: WaitlistStatus;
  registration_id: string | null;
  consent_marketing: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Subscriber {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: Interest;
  consent_marketing: boolean;
  consent_marketing_at: Date | null;
  unsubscribe_token: string;
  unsubscribed_at: Date | null;
  created_at: Date;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  preferred_date: string | null;
  guests: number;
  event_type: EventType;
  message: string | null;
  status: InquiryStatus;
  admin_note: string | null;
  created_at: Date;
}
