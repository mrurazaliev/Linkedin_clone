import { redirect } from "next/navigation";

// the app starts at the feed; proxy.ts sends guests to /login first
export default function Home() {
  redirect("/feed");
}
