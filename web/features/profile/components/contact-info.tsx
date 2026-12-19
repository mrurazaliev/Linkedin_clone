"use client";

import { useState } from "react";
import type { Profile } from "@/shared/api/types";
import { fullName } from "@/shared/lib/format";
import { Modal } from "@/shared/ui/modal";
import { useT } from "@/shared/lib/i18n-client";

// the blue "Contact info" link after the location; opens a small window like LinkedIn's
export function ContactInfo({ profile }: { profile: Profile }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const joined = new Date(profile.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="font-semibold text-primary hover:underline">{t("Contact info")}</button>
      {open && (
        <Modal title={fullName(profile)} onClose={() => setOpen(false)}>
          <h3 className="text-xl font-semibold">{t("Contact info")}</h3>
          <dl className="mt-4 space-y-4">
            <div>
              <dt className="font-semibold">Your Profile</dt>
              <dd><a href={`/profile/${profile.id}`} className="font-semibold text-primary hover:underline">linkedin-clone/profile/{profile.id}</a></dd>
            </div>
            {profile.location && (
              <div>
                <dt className="font-semibold">Location</dt>
                <dd>{profile.location}</dd>
              </div>
            )}
            <div>
              <dt className="font-semibold">Member since</dt>
              <dd>{joined}</dd>
            </div>
          </dl>
        </Modal>
      )}
    </>
  );
}
