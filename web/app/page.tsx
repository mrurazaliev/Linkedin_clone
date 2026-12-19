import { LandingPage } from "@/features/landing";

// "/": the front page for guests. proxy.ts sends a logged-in user straight on to /feed
export default function Home() {
  return <LandingPage />;
}
