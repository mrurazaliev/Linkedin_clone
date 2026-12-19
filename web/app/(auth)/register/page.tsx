import Link from "next/link";
import { AuthForm, register } from "@/features/auth";
import { APP_NAME } from "@/shared/lib/brand";
import { getT } from "@/shared/lib/i18n-server";

export default async function RegisterPage() {
  const t = await getT();
  return (
    <div className="space-y-6">
      <h1 className="text-center text-3xl leading-tight">Make the most of your professional life</h1>
      <div className="rounded-lg p-0 sm:p-6 sm:shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
        <AuthForm action={register} mode="register" />
      </div>
      <p className="text-center">
        Already on {APP_NAME}?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">{t("Sign in")}</Link>
      </p>
    </div>
  );
}
