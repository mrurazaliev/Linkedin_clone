import Link from "next/link";
import { AuthForm, login } from "@/features/auth";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="rounded-lg p-0 sm:p-6 sm:shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
        <h1 className="text-3xl font-semibold">Sign in</h1>
        <p className="mt-1 mb-6 text-muted-foreground">Stay updated on your professional world</p>
        <AuthForm action={login} mode="login" next={next} />
      </div>
      <p className="text-center">
        New here?{" "}
        <Link href="/register" className="font-semibold text-primary hover:underline">Join now</Link>
      </p>
      <p className="text-center text-xs text-muted-foreground">Test: ibrohim@test.com / password123</p>
    </div>
  );
}
