import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth";
import { ConnectButton, PeopleYouMayKnow, RequestButtons } from "@/features/network";
import { EducationSection, ExperienceSection, ProfileHeader, SkillsSection } from "@/features/profile";
import { api, apiOrNull } from "@/shared/api/server";
import type { Profile, UserCard } from "@/shared/api/types";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [me, profile, suggestions] = await Promise.all([
    requireUser(),
    apiOrNull<Profile>(`/api/users/${id}`),
    api<UserCard[]>("/api/users/suggestions"),
  ]);
  if (!profile) notFound();
  const isMe = profile.id === me.id;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-2">
        <ProfileHeader profile={profile} isMe={isMe} actions={isMe ? null : <ConnectionActions profile={profile} />} />

        {(isMe || profile.about) && (
          <Card className="p-4 sm:p-6">
            <CardTitle>About</CardTitle>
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
      </div>

      <Card className="hidden p-4 lg:block">
        <CardTitle className="text-base">People you may know</CardTitle>
        <PeopleYouMayKnow people={suggestions.filter((person) => person.id !== profile.id)} layout="list" />
      </Card>
    </div>
  );
}

// someone else's profile: the buttons depend on the connection between us
function ConnectionActions({ profile }: { profile: Profile }) {
  const { connection } = profile;
  if (!connection) return <ConnectButton userId={profile.id} />;
  if (connection.status === "pending" && connection.incoming) return <RequestButtons connectionId={connection.id} />;
  if (connection.status === "pending") return <Button size="md" variant="outline" disabled>Pending</Button>;
  return <Link href={`/messages?with=${profile.id}`} className={buttonVariants({ size: "md" })}>Message</Link>;
}
