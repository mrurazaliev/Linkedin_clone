import Form from "next/form";
import { Button } from "@/shared/ui/button";
import { PinIcon, SearchIcon } from "@/shared/ui/icons";
import { getT } from "@/shared/lib/i18n-server";

type Props = { q?: string; where?: string; className?: string };

// "Title, skill or company" + "City" + Search, like LinkedIn's job search bar.
// A plain form: Search opens the results page /jobs?q=…&where=… (it works before the page's JS loads too)
export async function JobSearchForm({ q = "", where = "", className }: Props) {
  const t = await getT();
  return (
    <Form action="/jobs" role="search" aria-label={t("Search for jobs")} className={className}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex h-10 items-center sm:flex-1 gap-2 rounded-md border border-black/60 bg-white px-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
          <SearchIcon className="size-5 shrink-0 text-muted-foreground" />
          <input key={q} name="q" type="search" defaultValue={q} placeholder={t("Title, skill or company")}
            aria-label={t("Title, skill or company")} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
        </label>
        <label className="flex h-10 items-center sm:flex-1 gap-2 rounded-md border border-black/60 bg-white px-3 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary sm:max-w-64">
          <PinIcon className="size-5 shrink-0 text-muted-foreground" />
          <input key={where} name="where" type="search" defaultValue={where} placeholder={t("City")}
            aria-label={t("City")} className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
        </label>
        <Button type="submit" size="md">{t("Search")}</Button>
      </div>
    </Form>
  );
}

