import Link from "next/link";
import { ArchOutline } from "@/components/brand/Brand";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center px-5 pt-16 text-center">
      <ArchOutline className="h-28 w-20" />
      <h1 className="mt-6 text-4xl">הדלת הזאת סגורה</h1>
      <p className="mt-3 text-ink-muted">העמוד לא נמצא. אולי הסיפור עוד לא פורסם, או שהקישור השתנה.</p>
      <Link href="/stories" className="btn mt-8">
        לסיפורים הקרובים
      </Link>
    </section>
  );
}
