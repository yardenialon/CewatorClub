import type { MetadataRoute } from "next";
import { config } from "@/lib/config";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = config.siteUrl;
  const { rows } = await db.query<{ slug: string; updated_at: Date }>(
    `select slug, updated_at from stories where visibility = 'public' order by date desc`,
  );
  return [
    { url: `${base}/` },
    { url: `${base}/stories` },
    { url: `${base}/private-events` },
    ...rows.map((r) => ({ url: `${base}/stories/${r.slug}`, lastModified: r.updated_at })),
  ];
}
