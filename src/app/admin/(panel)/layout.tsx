import Link from "next/link";
import { LogoLink } from "@/components/brand/Brand";
import { requireAdmin } from "@/lib/admin-auth";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "סיפורים"],
  ["/admin/inquiries", "פניות"],
  ["/admin/subscribers", "רשימת תפוצה"],
  ["/admin/outbox", "מיילים"],
] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const email = await requireAdmin();
  return (
    <>
      <header className="no-print sticky top-0 z-30 border-b border-line-soft bg-bg-deep/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3">
          <LogoLink />
          <span className="story-label hidden text-[0.7rem] sm:inline">ניהול</span>
          <form action={logoutAction} className="ms-auto">
            <button className="text-sm text-ink-muted hover:text-gold-bright" title={email}>
              יציאה
            </button>
          </form>
        </div>
        <nav aria-label="ניווט ניהול" className="mx-auto max-w-6xl overflow-x-auto px-4">
          <ul className="flex gap-6 whitespace-nowrap pb-2 text-[0.95rem]">
            {NAV.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="text-ink-muted hover:text-gold-bright">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/" className="text-ink-muted hover:text-gold-bright" target="_blank">
                לאתר ↗
              </Link>
            </li>
          </ul>
        </nav>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 pb-24 pt-6">
        {children}
      </main>
    </>
  );
}
