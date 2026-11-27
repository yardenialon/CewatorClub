import { Divider } from "@/components/brand/Brand";

/** Shell for legal pages. Wording is supplied by the owners and their advisor. */
export function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-5 pt-8">
      <header className="text-center">
        <h1 className="text-5xl">{title}</h1>
        <Divider className="mt-5" />
      </header>
      <div className="mt-10 border border-dashed border-gold/50 bg-surface/40 px-5 py-4 text-gold-bright" role="note">
        טקסט זמני. הנוסח הסופי יסופק על ידי הבעלים לאחר בדיקה משפטית.
      </div>
      <div className="mt-10 space-y-5 text-ink/90 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:text-ink">{children}</div>
    </article>
  );
}
