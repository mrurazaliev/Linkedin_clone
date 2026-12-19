import type { Metadata } from "next";
import { requireUser } from "@/features/auth";
import { OnboardingFlow } from "@/features/onboarding";

export const metadata: Metadata = { title: "Welcome" };

// the first stop after "Agree & Join": two short questions, then the feed
export default async function OnboardingPage() {
  const me = await requireUser();
  return <OnboardingFlow firstName={me.firstName} />;
}
