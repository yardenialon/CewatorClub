import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Frank_Ruhl_Libre } from "next/font/google";
import { config } from "@/lib/config";
import "./globals.css";

// One Hebrew serif for the whole system, matching the tagline in the logo.
// Swap here when the original tagline font file is identified.
const frank = Frank_Ruhl_Libre({
  variable: "--font-frank",
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});


const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500"],
  // Only used for the wordmark: keep it off the critical path.
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: { default: "PNIMA · כל ערב, סיפור אחר", template: "%s · PNIMA" },
  description: "ערבים אינטימיים ברמת השרון. 45 אורחים, שולחן אחד ארוך של אוכל טוב, וסיפור אחר בכל פעם.",
  openGraph: {
    type: "website",
    locale: "he_IL",
    siteName: "PNIMA",
    title: "PNIMA · כל ערב, סיפור אחר",
    description: "ערבים אינטימיים ברמת השרון. 45 אורחים, שולחן אחד ארוך של אוכל טוב, וסיפור אחר בכל פעם.",
  },
};

export const viewport: Viewport = {
  themeColor: "#4A0012",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${frank.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
