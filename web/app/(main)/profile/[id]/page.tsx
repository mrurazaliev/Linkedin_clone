import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth";
import { EducationSection, ExperienceSection, ProfileHeader, SkillsSection } from "@/features/profile";
import { apiOrNull } from "@/shared/api/server";
import type { Profile } from "@/shared/api/types";
import { Button, buttonVariants } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [me, profile] = await Promise.all([requireUser(), apiOrNull<Profile>(`/api/users/${id}`)]);
  if (!profile) notFound();
  const isMe = profile.id === me.id;

  return (
    <div className="mx-auto max-w-[804px] space-y-2">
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
  );
}

// someone else's profile: the button depends on the connection between us
function ConnectionActions({ profile }: { profile: Profile }) {
  if (profile.connection?.status === "accepted") {
    return <Link href={`/messages?with=${profile.id}`} className={buttonVariants({ size: "md" })}>Message</Link>;
  }
  if (profile.connection?.status === "pending") {
    return <Button size="md" variant="outline" disabled>Pending</Button>;
  }
  return <Button size="md" disabled title="Connect comes with the Network task">Connect</Button>;
}
