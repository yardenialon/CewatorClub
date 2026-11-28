import { ImageResponse } from "next/og";
import { getPublicStory } from "@/lib/stories";
import { formatDateLong, formatPrice, storyNumber } from "@/lib/format";
import { OG, OgArch, OgCard, ogFonts, rtl } from "@/lib/og";

export const alt = "PNIMA · כל ערב, סיפור אחר";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getPublicStory(slug);
  const fonts = await ogFonts();
  if (!data) {
    return new ImageResponse(
      <OgCard>
        <OgArch />
      </OgCard>,
      { ...size, fonts },
    );
  }
  const { story } = data;
  const guest = story.guest_name && !story.guest_name.startsWith("[") ? story.guest_name : null;
  return new ImageResponse(
    <OgCard>
      {/* RTL layout: text block on the right, arch on the left */}
      <OgArch number={storyNumber(story.number)} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", maxWidth: 680, textAlign: "right" }}>
        <div style={{ fontFamily: "Cormorant", fontSize: 30, letterSpacing: 12, color: OG.ink, marginBottom: 26 }}>PNIMA</div>
        <div style={{ fontSize: 30, color: OG.gold }}>{rtl(`סיפור ${storyNumber(story.number)} · ${story.category_label}`)}</div>
        {guest && <div style={{ fontSize: 72, color: OG.ink, marginTop: 12 }}>{rtl(guest)}</div>}
        <div style={{ fontSize: guest ? 46 : 76, color: guest ? OG.gold : OG.ink, marginTop: 10, lineHeight: 1.15 }}>
          {rtl(story.title)}
        </div>
        <div style={{ width: 120, height: 1, background: OG.gold, margin: "30px 0" }} />
        <div style={{ fontSize: 32, color: OG.ink }}>{rtl(formatDateLong(story.date))}</div>
        <div style={{ fontSize: 28, color: OG.bright, marginTop: 8 }}>
          {rtl(`רמת השרון · ${story.capacity} אורחים בלבד · ${formatPrice(story.price_ils)}`)}
        </div>
      </div>
    </OgCard>,
    { ...size, fonts },
  );
}
