-- Story photography for the scroll experience.
-- image_position: CSS object-position focal point for the guest portrait (keeps the face in frame).
-- menu_images: up to four approved dish/drink photos shown at the edges of "תפריט הערב".
alter table stories add column if not exists image_position text not null default '50% 30%';
alter table stories add column if not exists image_alt text;
alter table stories add column if not exists menu_images jsonb not null default '[]'::jsonb;
