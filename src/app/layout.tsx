import type { Metadata, Viewport } from "next";
import { Assistant, Cormorant_Garamond, Frank_Ruhl_Libre } from "next/font/google";
import { config } from "@/lib/config";
import "./globals.css";

const frank = Frank_Ruhl_Libre({
  variable: "--font-frank",
  subsets: ["hebrew", "latin"],
  weight: ["500"],
  display: "swap",
});

const assistant = Assistant({
  variable: "--font-assistant",
  subsets: ["hebrew", "latin"],
  weight: ["400", "600"],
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
  themeColor: "#2A0810",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={`${frank.variable} ${assistant.variable} ${cormorant.variable}`}>
      <body>{children}</body>
    </html>
  );
}
