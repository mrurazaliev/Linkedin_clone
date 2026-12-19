import Link from "next/link";
import type { Profile } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { getT } from "@/shared/lib/i18n-server";

// left column of the feed: cover strip, my photo over it, name, headline, connections
export async function ProfileMini({ me }: { me: Profile }) {
  const t = await getT();
  return (
    <Card className="overflow-hidden">
      <div className="h-14 bg-[#a0b4b7] bg-cover bg-center" style={me.coverUrl ? { backgroundImage: `url(${me.coverUrl})` } : undefined} />
      <Link href={`/profile/${me.id}`} className="-mt-9 block px-4 pb-4 text-center">
        <Avatar user={me} className="mx-auto size-[72px] border-2 border-white text-xl" />
        <p className="mt-3 text-base font-semibold hover:underline">{fullName(me)}</p>
        <p className="mt-1 text-xs text-muted-foreground">{me.headline}</p>
      </Link>
      <Link href="/network" className="flex justify-between border-t px-4 py-3 text-xs font-semibold text-muted-foreground hover:bg-black/5">
        {t("Connections")} <span className="text-primary">{me.connectionsCount}</span>
      </Link>
    </Card>
  );
}
