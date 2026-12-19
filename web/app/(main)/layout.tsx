import { requireUser } from "@/features/auth";
import { SearchBox } from "@/features/search";
import { UnreadBadge } from "@/features/notifications";
import { MessagingDock } from "@/features/messages";
import { Header } from "@/shared/layout/header";

// every page after login: header on top, content in the 1128 px column, room for the phone nav bar at the bottom,
// and the Messaging box in the corner
export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <>
      <Header user={user} search={<SearchBox />} badge={<UnreadBadge />} />
      <div className="mx-auto max-w-[1128px] px-0 py-4 pb-20 sm:px-3 md:pb-16">{children}</div>
      <MessagingDock me={user} />
    </>
  );
}
