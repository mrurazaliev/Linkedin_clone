import Link from "next/link";
import { requireUser } from "@/features/auth";
import { LanguageForm, PasswordForm, signOutEverywhere } from "@/features/settings";
import { api } from "@/shared/api/server";
import { APP_NAME } from "@/shared/lib/brand";
import { getLang, getT } from "@/shared/lib/i18n-server";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { LockIcon, UserIcon } from "@/shared/ui/icons";

export const metadata = { title: "Settings" };

type Props = { searchParams: Promise<{ section?: string }> };

// LinkedIn's Settings: the sections on the left, the open one on the right.
// /settings (or ?section=language): Account preferences → Language; ?section=security: Sign in & security
export default async function SettingsPage({ searchParams }: Props) {
  const section = (await searchParams).section === "security" ? "security" : "preferences";
  const [me, lang, t] = await Promise.all([requireUser(), getLang(), getT()]);
  const sessions = section === "security" ? await api<{ id: number; createdAt: string }[]>("/api/auth/sessions") : [];

  const links = [
    { name: "preferences", href: "/settings", label: t("Account preferences"), Icon: UserIcon },
    { name: "security", href: "/settings?section=security", label: t("Sign in & security"), Icon: LockIcon },
  ];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[300px_1fr]">
      <Card className="p-4">
        <h1 className="flex items-center gap-3 text-3xl font-semibold">
          <Avatar user={me} className="size-10 text-sm" /> {t("Settings")}
        </h1>
        <nav className="mt-4">
          {links.map(({ name, href, label, Icon }) => (
            <Link key={name} href={href} aria-current={section === name ? "page" : undefined}
              className={cn("flex items-center gap-3 rounded px-2 py-3 text-lg font-semibold hover:bg-black/5", section === name && "text-success")}>
              <Icon className="size-6" /> {label}
            </Link>
          ))}
        </nav>
      </Card>

      {section === "preferences" ? (
        <Card className="p-6">
          <h2 className="text-base font-semibold">{t("Language")}</h2>
          <p>{t(`Select the language you use on ${APP_NAME}`)}</p>
          <LanguageForm lang={lang} />
        </Card>
      ) : (
        <div className="space-y-2">
          <Card>
            <h2 className="px-6 pt-5 pb-2 text-xl font-semibold">{t("Account access")}</h2>
            <div className="flex items-center justify-between border-t px-6 py-4">
              <span className="text-base">{t("Email address")}</span>
              <span className="text-muted-foreground">{me.email}</span>
            </div>
            <div className="border-t px-6 py-4">
              <h3 className="mb-3 text-base">{t("Change password")}</h3>
              <PasswordForm />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4">
              <span>
                <span className="block text-base">{t("Where you’re signed in")}</span>
                <span className="block text-muted-foreground">
                  {sessions.length} {lang === "ru" ? "активных сеансов" : sessions.length === 1 ? "active session" : "active sessions"}
                </span>
              </span>
              <form action={signOutEverywhere}>
                <Button type="submit" variant="outline">{t("Sign out of all sessions")}</Button>
              </form>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
