import "server-only";
import { db } from "./db";
import { expireHolds, getSeats, getStoryById, getStoryBySlug, STORY_SELECT, storyState } from "./booking";
import { holdExpiredEmail } from "./email/templates";
import { sendEmail } from "./email/send";
import type { Registration, Seats, Story, StoryState } from "./types";

export interface StoryWithSeats {
  story: Story;
  seats: Seats;
  state: StoryState;
}

/** Sends a "hold expired" email for each newly expired hold (each row is returned once by expireHolds). */
export async function notifyExpired(rows: Registration[]) {
  const cache = new Map<string, Story | null>();
  for (const reg of rows) {
    if (!cache.has(reg.story_id)) cache.set(reg.story_id, await getStoryById(db, reg.story_id));
    const story = cache.get(reg.story_id);
    if (story) await sendEmail({ to: reg.email, ...holdExpiredEmail(story, reg) });
  }
}

/** Lazy expiry on availability reads, as the brief asks. */
async function sweep(now: Date, storyId?: string) {
  try {
    const expired = await expireHolds(db, now, storyId);
    if (expired.length) await notifyExpired(expired);
  } catch (e) {
    console.error("hold sweep failed", e);
  }
}

async function withSeats(stories: Story[], now: Date): Promise<StoryWithSeats[]> {
  return Promise.all(
    stories.map(async (story) => {
      const seats = await getSeats(db, story, now);
      return { story, seats, state: storyState(story, seats, now) };
    }),
  );
}

/** Published, public, not yet started — soonest first. */
export async function listUpcomingPublic(now = new Date()): Promise<StoryWithSeats[]> {
  await sweep(now);
  const { rows } = await db.query<Story>(
    `select ${STORY_SELECT} from stories s
      where s.visibility = 'public' and ((s.date + s.start_time) at time zone 'Asia/Jerusalem') > $1
      order by s.date asc, s.start_time asc`,
    [now],
  );
  return withSeats(rows, now);
}

export async function listPastPublic(now = new Date()): Promise<Story[]> {
  const { rows } = await db.query<Story>(
    `select ${STORY_SELECT} from stories s
      where s.visibility = 'public' and ((s.date + s.start_time) at time zone 'Asia/Jerusalem') <= $1
      order by s.date desc`,
    [now],
  );
  return rows;
}

/** Public or invite-only story by slug (drafts are never served to the public). */
export async function getPublicStory(slug: string, now = new Date()): Promise<StoryWithSeats | null> {
  const story = await getStoryBySlug(db, slug);
  if (!story || story.visibility === "draft") return null;
  await sweep(now, story.id);
  const seats = await getSeats(db, story, now);
  return { story, seats, state: storyState(story, seats, now) };
}

export async function getStoryForPreview(slug: string, now = new Date()): Promise<StoryWithSeats | null> {
  const story = await getStoryBySlug(db, slug);
  if (!story) return null;
  const seats = await getSeats(db, story, now);
  return { story, seats, state: storyState(story, seats, now) };
}

export async function getRegistrationByToken(token: string) {
  if (!/^[A-Za-z0-9_-]{16,64}$/.test(token)) return null;
  const now = new Date();
  const { rows } = await db.query<Registration>(`select * from registrations where token = $1`, [token]);
  const reg = rows[0];
  if (!reg) return null;
  await sweep(now, reg.story_id);
  const fresh = (await db.query<Registration>(`select * from registrations where id = $1`, [reg.id])).rows[0];
  const story = (await getStoryById(db, reg.story_id))!;
  return { registration: fresh, story };
}

export { sweep as sweepExpiredHolds };
