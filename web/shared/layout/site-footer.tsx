import { getT } from "@/shared/lib/i18n-server";
import { Logo } from "@/shared/ui/logo";
import { ChevronDownIcon } from "@/shared/ui/icons";
import { APP_NAME } from "@/shared/lib/brand";

// LinkedIn's small grey links under the right column. Our pages for them don't exist, so they are plain text
const LINKS = ["About", "Accessibility", "Help Center", "Privacy & Terms", "Ad Choices", "Advertising", "Business Services", "Get the app", "More"];
const WITH_ARROW = ["Privacy & Terms", "Business Services"];

export async function SiteFooter() {
  const t = await getT();
  return (
    <footer className="px-4 py-4 text-center text-xs text-muted-foreground">
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {LINKS.map((link) => (
          <li key={link} className="flex items-center gap-0.5">
            {t(link)}
            {WITH_ARROW.includes(link) && <ChevronDownIcon className="size-3" />}
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center justify-center gap-1.5 text-foreground">
        <Logo className="size-4 rounded-sm text-[8px]" /> {APP_NAME} © {new Date().getFullYear()}
      </p>
    </footer>
  );
}
