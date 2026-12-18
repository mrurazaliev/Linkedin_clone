import Link from "next/link";
import type { Profile } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { EditProfileButton } from "./edit-profile-modal";

type Props = {
  profile: Profile;
  isMe: boolean;
  // Connect / Pending / Message for someone else's profile, made by the page
  actions?: React.ReactNode;
};

// top card: cover, round photo over it, name, headline, location, connections, buttons
export function ProfileHeader({ profile, isMe, actions }: Props) {
  const count = `${profile.connectionsCount} connection${profile.connectionsCount === 1 ? "" : "s"}`;

  return (
    <Card className="overflow-hidden">
      {/* a background image, so a broken cover link just leaves the grey strip */}
      <div
        className="h-24 bg-[#a0b4b7] bg-cover bg-center sm:h-50"
        style={profile.coverUrl ? { backgroundImage: `url(${JSON.stringify(profile.coverUrl)})` } : undefined}
      />
      {/* flow-root: the photo's negative margin pulls only the photo up, not this whole block */}
      <div className="relative flow-root px-4 pb-5 sm:px-6">
        <Avatar user={profile} className="-mt-14 size-28 border-4 border-white text-3xl sm:-mt-28 sm:size-38 sm:text-5xl" />
        {isMe && (
          <div className="absolute top-3 right-3 sm:right-4">
            <EditProfileButton profile={profile} />
          </div>
        )}

        <h1 className="mt-3 text-2xl font-semibold">{fullName(profile)}</h1>
        <p className="mt-0.5 text-base">{profile.headline}</p>
        {profile.location && <p className="mt-1 text-muted-foreground">{profile.location}</p>}
        {isMe ? (
          <Link href="/network" className="mt-1 inline-block font-semibold text-primary hover:underline">{count}</Link>
        ) : (
          <p className="mt-1 font-semibold text-primary">{count}</p>
        )}

        {actions && <div className="mt-4 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </Card>
  );
}
