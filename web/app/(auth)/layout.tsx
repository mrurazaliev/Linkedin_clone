import Link from "next/link";
import { Logo } from "@/shared/ui/logo";
import { APP_NAME } from "@/shared/lib/brand";
import { getT } from "@/shared/lib/i18n-server";
import { AuthIllustration } from "@/features/auth/components/auth-illustration";

// login and register, like LinkedIn's front page: logo on top, the form on the left,
// a big welcome line and a picture on the right. Phones get the form only
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const t = await getT();
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="mx-auto flex h-16 w-full max-w-[1128px] items-center px-4">
        <Link href="/login" className="flex items-center gap-2 text-xl font-bold text-primary">
          <Logo /> <span className="hidden sm:inline">{APP_NAME}</span>
        </Link>
      </header>
      <div className="mx-auto grid w-full max-w-[1128px] flex-1 grid-cols-[minmax(0,1fr)] items-start gap-8 px-4 pt-4 lg:items-center pb-16 lg:grid-cols-[400px_1fr] lg:gap-16">
        <main className="mx-auto w-full max-w-[400px]">{children}</main>
        <aside className="hidden lg:block">
          <p className="mb-6 max-w-[520px] text-[40px] leading-[1.15] font-light text-[#8f5849]">
            {t("Welcome to your professional community")}
          </p>
          <AuthIllustration className="w-full max-w-[520px]" />
        </aside>
      </div>
    </div>
  );
}
