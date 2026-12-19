"use client";

import { useState } from "react";
import type { JobPreferences } from "@/shared/api/types";
import { ChipInput } from "@/shared/ui/chip-input";
import { Checkbox } from "@/shared/ui/checkbox";
import { useT } from "@/shared/lib/i18n-client";
import { CITIES, JOB_TITLES } from "../suggestions";

// "What kind of jobs are you interested in?": job titles and cities as chips, and "open to remote".
// Used by the onboarding's second step and by the "Open to" window on my profile.
// onChange tells the form whether anything is chosen, so it can turn its button on
export function JobPreferencesFields({ initial, onChange }: { initial?: JobPreferences; onChange?: (chosen: boolean) => void }) {
  const t = useT();
  const [titles, setTitles] = useState(initial?.titles ?? []);
  const [locations, setLocations] = useState(initial?.locations ?? []);

  function changeTitles(list: string[]) {
    setTitles(list);
    onChange?.(list.length > 0 || locations.length > 0);
  }
  function changeLocations(list: string[]) {
    setLocations(list);
    onChange?.(titles.length > 0 || list.length > 0);
  }

  return (
    <div className="space-y-5">
      <ChipInput label={t("Job titles")} name="titles" chips={titles} setChips={changeTitles} items={JOB_TITLES} placeholder={t("Ex: Frontend developer")} />
      <ChipInput label={t("Locations")} name="locations" chips={locations} setChips={changeLocations} items={CITIES} placeholder={t("Ex: Dushanbe")} />
      <Checkbox name="remote" defaultChecked={initial?.remote} label={t("I’m open to remote work")} />
    </div>
  );
}
