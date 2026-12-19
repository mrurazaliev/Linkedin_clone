import type { Metadata } from "next";
import { requireUser } from "@/features/auth";
import { OnboardingFlow } from "@/features/onboarding";

export const metadata: Metadata = { title: "Welcome" };

export default async function OnboardingPage() {
  const me = await requireUser();
  return <OnboardingFlow firstName={me.firstName} />;
}
