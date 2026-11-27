import type { Metadata } from "next";

export const metadata: Metadata = { title: { default: "ניהול", template: "%s · ניהול PNIMA" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="min-h-svh bg-bg">{children}</div>;
}
