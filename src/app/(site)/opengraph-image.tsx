import { ImageResponse } from "next/og";
import { OG, OgArch, OgCard, ogFonts, rtl } from "@/lib/og";

export const alt = "PNIMA · כל ערב, סיפור אחר";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <OgCard>
      <OgArch />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
        <div style={{ fontFamily: "Cormorant", fontSize: 110, letterSpacing: 36, color: OG.ink }}>PNIMA</div>
        <div style={{ fontSize: 46, color: OG.gold, marginTop: 10 }}>{rtl("כל ערב, סיפור אחר")}</div>
        <div style={{ fontSize: 30, color: OG.muted, marginTop: 30 }}>{rtl("ערבים אינטימיים ברמת השרון · 45 אורחים")}</div>
      </div>
    </OgCard>,
    { ...size, fonts: await ogFonts() },
  );
}
