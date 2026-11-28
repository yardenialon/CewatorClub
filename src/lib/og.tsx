import { readFile } from "node:fs/promises";
import path from "node:path";

/** Fonts for next/og (Satori reads woff, not woff2). Files are OFL-licensed, copied from @fontsource. */
export async function ogFonts() {
  const dir = path.join(process.cwd(), "assets", "fonts");
  const [he, la, word] = await Promise.all([
    readFile(path.join(dir, "frank-ruhl-libre-hebrew-500-normal.woff")),
    readFile(path.join(dir, "frank-ruhl-libre-latin-500-normal.woff")),
    readFile(path.join(dir, "cormorant-garamond-latin-500-normal.woff")),
  ]);
  return [
    { name: "Frank", data: he, weight: 500 as const, style: "normal" as const },
    { name: "Frank", data: la, weight: 500 as const, style: "normal" as const },
    { name: "Cormorant", data: word, weight: 500 as const, style: "normal" as const },
  ];
}

export const OG = { bg: "#2A0810", wine: "#4A0012", deep: "#1D050A", gold: "#E3A67F", bright: "#F6CFA8", ink: "#F5EADD", muted: "#C8AA9B" };

/** The brand frame + arch used by every share image. */
export function OgCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: `radial-gradient(ellipse 90% 80% at 50% 30%, ${OG.wine}, ${OG.bg} 60%, ${OG.deep})`,
        padding: 26,
        fontFamily: "Frank",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          border: `1px solid rgba(227,166,127,0.5)`,
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 80px",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function OgArch({ number }: { number?: string }) {
  return (
    <div
      style={{
        width: 250,
        height: 360,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingBottom: 60,
        border: `2px solid ${OG.gold}`,
        borderRadius: "125px 125px 0 0",
        background: `radial-gradient(ellipse 100% 70% at 50% 100%, rgba(227,166,127,0.4), rgba(74,0,18,0.2) 70%)`,
      }}
    >
      {number && <div style={{ fontFamily: "Cormorant", fontSize: 110, color: OG.ink, lineHeight: 1 }}>{number}</div>}
    </div>
  );
}

/**
 * Satori has no bidi support: it draws Hebrew left-to-right. Convert a logical
 * RTL string into visual order: LTR runs (numbers, Latin) stay as they are,
 * everything else is reversed, and the run order is reversed. Single line only.
 */
export function rtl(text: string): string {
  const tokens = text.match(/[A-Za-z0-9]+(?:[.:,/-][A-Za-z0-9]+)*|[^A-Za-z0-9]+/g) ?? [];
  const mirror: Record<string, string> = { "(": ")", ")": "(", "[": "]", "]": "[" };
  return tokens
    .map((t) => (/^[A-Za-z0-9]/.test(t) ? t : [...t].reverse().map((c) => mirror[c] ?? c).join("")))
    .reverse()
    .join("");
}
