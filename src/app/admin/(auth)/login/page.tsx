import { Logo } from "@/components/brand/Brand";
import { LoginForm } from "./LoginForm";

export const metadata = { title: "כניסה" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col justify-center px-5 py-10">
      <div className="mb-10 text-center">
        <Logo size="md" />
        <h1 className="mt-6 text-3xl">כניסה לניהול</h1>
      </div>
      {error && <p className="mb-4 text-center text-err">הקישור פג או כבר נוצל. בקשו קישור חדש.</p>}
      <LoginForm />
    </main>
  );
}
