import type { UserCard } from "@/shared/api/types";
import { Card } from "@/shared/ui/card";
import { PeopleYouMayKnow } from "@/features/network";
import { getT } from "@/shared/lib/i18n-server";

// right column of the feed: Fotima's "People you may know" list (task 21) in a card
export async function PeopleAside({ people }: { people: UserCard[] }) {
  const t = await getT();
  return (
    <Card className="p-4">
      <h2 className="text-base font-semibold">{t("People you may know")}</h2>
      <PeopleYouMayKnow people={people} layout="list" />
    </Card>
  );
}
