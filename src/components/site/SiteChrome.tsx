import Link from "next/link";
import { config, instagramLink, whatsappLink } from "@/lib/config";
import { Divider, Logo, LogoLink } from "@/components/brand/Brand";

export function SiteHeader() {
  return (
    <header className="relative z-20">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:bg-bg-deep focus:px-4 focus:py-2"
      >
        דילוג לתוכן
      </a>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 md:px-10 md:py-6">
        <span className="site-logo">
          <LogoLink />
        </span>
        <nav aria-label="ניווט ראשי">
          <ul className="flex items-center gap-5 text-[0.95rem] md:gap-8">
            <li>
              <Link href="/stories" className="text-ink-muted transition-colors hover:text-gold-bright">
                הערבים
              </Link>
            </li>
            <li>
              <Link href="/private-events" className="text-ink-muted transition-colors hover:text-gold-bright">
                אירוע פרטי
              </Link>
            </li>
            <li className="hidden sm:block">
              <Link href="/#about" className="text-ink-muted transition-colors hover:text-gold-bright">
                על פנימה
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const wa = whatsappLink("היי PNIMA, יש לי שאלה");
  const ig = instagramLink();
  return (
    <footer className="relative mt-24 bg-bg-deep">
      <div className="h-px bg-gradient-to-l from-transparent via-line to-transparent" />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-5 py-14 text-center md:px-10">
        <Logo size="md" />
        <p className="max-w-sm text-ink-muted">
          ערבים אינטימיים ב{config.area}. מספר המקומות מוגבל, וכל ערב נבנה פעם אחת.
        </p>
        {(wa || ig) && (
          <ul className="flex items-center gap-6">
            {wa && (
              <li>
                <a href={wa} className="link" target="_blank" rel="noopener noreferrer">
                  וואטסאפ
                </a>
              </li>
            )}
            {ig && (
              <li>
                <a href={ig} className="link" target="_blank" rel="noopener noreferrer">
                  אינסטגרם
                </a>
              </li>
            )}
          </ul>
        )}
        <Divider />
        <nav aria-label="מידע משפטי">
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-ink-muted">
            <li>
              <Link href="/privacy" className="hover:text-gold-bright">
                מדיניות פרטיות
              </Link>
            </li>
            <li>
              <Link href="/accessibility" className="hover:text-gold-bright">
                הצהרת נגישות
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-gold-bright">
                תנאי שימוש
              </Link>
            </li>
          </ul>
        </nav>
        <p className="text-xs text-ink-muted/80">
          © <span className="tnum">{new Date().getFullYear()}</span> <span className="ltr wordmark text-[0.7rem]">PNIMA</span>
        </p>
      </div>
    </footer>
  );
}
