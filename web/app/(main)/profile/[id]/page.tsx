import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth";
import { ConnectButton, PeopleYouMayKnow, RequestButtons } from "@/features/network";
import { EducationSection, ExperienceSection, LanguagesSection, ProfileHeader, ProfileMoreMenu, SkillsSection } from "@/features/profile";
import { api, apiOrNull } from "@/shared/api/server";
import type { Profile, UserCard } from "@/shared/api/types";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { SiteFooter } from "@/shared/layout/site-footer";
import { getT } from "@/shared/lib/i18n-server";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const t = await getT();
  const { id } = await params;
  const [me, profile, suggestions] = await Promise.all([
    requireUser(),
    apiOrNull<Profile>(`/api/users/${id}`),
    api<UserCard[]>("/api/users/suggestions"),
  ]);
  if (!profile) notFound();
  const isMe = profile.id === me.id;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-2">
        <ProfileHeader profile={profile} isMe={isMe} actions={isMe ? null : <ConnectionActions profile={profile} />} />

        {(isMe || profile.about) && (
          <Card className="p-4 sm:p-6">
            <CardTitle>{t("About")}</CardTitle>
            {profile.about ? (
              <p className="mt-2 whitespace-pre-line">{profile.about}</p>
            ) : (
              <p className="mt-2 text-muted-foreground">Tell people about yourself: use the pencil on the top card.</p>
            )}
          </Card>
        )}

        <ExperienceSection items={profile.experience} isMe={isMe} />
        <EducationSection items={profile.education} isMe={isMe} />
        <SkillsSection skills={profile.skills} isMe={isMe} />
        <LanguagesSection languages={profile.languages} isMe={isMe} />
      </div>

      <aside className="hidden lg:block">
        <Card className="p-4">
          <CardTitle className="text-base">{t("People you may know")}</CardTitle>
          <PeopleYouMayKnow people={suggestions.filter((person) => person.id !== profile.id)} layout="list" />
        </Card>
        <SiteFooter />
      </aside>
    </div>
  );
}

// someone else's profile: the buttons depend on the connection between us
// LinkedIn: "Message" + "More" when connected, otherwise Connect / Accept / Pending + "More"
async function ConnectionActions({ profile }: { profile: Profile }) {
  const t = await getT();
  const { connection } = profile;
  if (connection?.status === "accepted") {
    return (
      <>
        <Link href={`/messages?with=${profile.id}`} className={buttonVariants({ size: "md" })}>{t("Message")}</Link>
        <ProfileMoreMenu connectionId={connection.id} />
      </>
    );
  }
  // a request I sent and they haven't answered yet: the button starts on "Pending" (click to withdraw)
  const myRequest = connection?.status === "pending" && !connection.incoming ? connection.id : null;
  let main = <ConnectButton userId={profile.id} requestId={myRequest} />;
  if (connection?.status === "pending" && connection.incoming) main = <RequestButtons connectionId={connection.id} />;
  return <>{main}<ProfileMoreMenu /></>;
}
