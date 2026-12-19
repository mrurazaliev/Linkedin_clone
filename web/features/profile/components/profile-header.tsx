import Link from "next/link";
import type { Profile } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Avatar } from "@/shared/ui/avatar";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { EditProfileButton } from "./edit-profile-modal";
import { PictureEditor } from "./picture-editor";
import { ContactInfo } from "./contact-info";
import { ProfileMoreMenu } from "./profile-more-menu";
import { getLang, getT } from "@/shared/lib/i18n-server";
import { Cover } from "@/shared/ui/cover";
import { countText } from "@/shared/lib/i18n";

type Props = {
  profile: Profile;
  isMe: boolean;
  // Connect / Pending / Message for someone else's profile, made by the page
  actions?: React.ReactNode;
};

// top card: cover, round photo over it, name, headline, location, connections, buttons
export async function ProfileHeader({ profile, isMe, actions }: Props) {
  const count = countText(await getLang(), profile.connectionsCount, "connection", "connections");

  return (
    <Card className="overflow-hidden">
      {/* my own cover and photo open "change picture" on click, like LinkedIn */}
      {isMe ? <PictureEditor profile={profile} kind="cover" /> : <Cover url={profile.coverUrl} seed={profile.id} className="h-24 sm:h-50" />}
      {/* flow-root: the photo's negative margin pulls only the photo up, not this whole block */}
      <div className="relative flow-root px-4 pb-5 sm:px-6">
        {isMe
          ? <PictureEditor profile={profile} kind="avatar" className="-mt-14 size-28 sm:-mt-28 sm:size-38" />
          : <Avatar user={profile} className="-mt-14 size-28 border-4 border-white text-3xl sm:-mt-28 sm:size-38 sm:text-5xl" />}
        {isMe && (
          <div className="absolute top-3 right-3 sm:right-4">
            <EditProfileButton profile={profile} />
          </div>
        )}

        <h1 className="mt-3 text-2xl font-semibold">{fullName(profile)}</h1>
        <p className="mt-0.5 text-base">{profile.headline}</p>
        <p className="mt-1 text-muted-foreground">
          {profile.location && <>{profile.location} <span className="text-black/45">•</span> </>}
          <ContactInfo profile={profile} />
        </p>
        {isMe ? (
          <Link href="/network" className="mt-1 inline-block font-semibold text-primary hover:underline">{count}</Link>
        ) : (
          <p className="mt-1 font-semibold text-primary">{count}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">{isMe ? <OwnActions /> : actions}</div>
      </div>
    </Card>
  );
}

// my own profile, like LinkedIn: "Open to" (shown only), "Add profile section" that jumps to a section, "More"
async function OwnActions() {
  const t = await getT();
  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button size="md" aria-disabled className="cursor-not-allowed">{t("Open to")}</Button>
        </TooltipTrigger>
        <TooltipContent>Open to work: coming soon</TooltipContent>
      </Tooltip>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="md">{t("Add profile section")}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56 rounded-lg p-0 py-1">
          {[["Experience", "#experience"], ["Education", "#education"], ["Skills", "#skills"], ["Languages", "#languages"]].map(([label, href]) => (
            <DropdownMenuItem key={href} asChild className="rounded-none px-4 py-2.5 text-sm font-semibold">
              <a href={href}>{label}</a>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ProfileMoreMenu />
    </>
  );
}
