import Link from "next/link";
import { Logo } from "@/shared/ui/logo";
import { APP_NAME } from "@/shared/lib/brand";

// sign in, join and the first-time setup, like LinkedIn: white page, logo on top, one narrow column.
// The big welcome with the picture lives on the landing page (/)
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex h-16 max-w-[1128px] items-center px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold text-primary">
          <Logo /> <span className="hidden sm:inline">{APP_NAME}</span>
        </Link>
      </header>
      <main className="mx-auto max-w-[420px] px-4 pt-6 pb-16">{children}</main>
    </div>
  );
}
