import Link from "next/link";
import { APP_NAME } from "@/shared/lib/brand";
import { getLang, getT } from "@/shared/lib/i18n-server";
import { Logo } from "@/shared/ui/logo";
import { ArticleIcon, ChevronRightIcon, JobsIcon, NetworkIcon } from "@/shared/ui/icons";
import { LanguageForm } from "@/features/settings";
import { HeroPreview, JobRowPreview, LearnPreview, PeoplePreview, PeopleStrip } from "./landing-previews";

// the pills under "Explore collaborative articles" and "Find the right job"; a guest goes on to join
const TOPICS = ["Career", "Productivity", "Finance", "Soft skills", "Project management", "Education", "Technology", "Leadership", "E-commerce"];
const JOB_SEARCHES = ["Engineering", "Business development", "Finance", "Administrative assistant", "Retail", "Customer service", "Operations", "Information technology", "Marketing", "Human resources"];
const WHO_FOR = ["Find a coworker or classmate", "Find a new job", "Find a course or training"];

// the pill links: outlined, grey, rounded like LinkedIn's
const pill = "rounded-full px-4 py-2 font-semibold text-black/75 ring-1 ring-black/60 ring-inset transition-colors hover:bg-black/5 hover:text-black hover:ring-2";

// The front page for guests, laid out like LinkedIn's: a header with sign in and join,
// a big welcome with pieces of the real site next to it, then short sections that each lead to "Join now"
export async function LandingPage() {
  const t = await getT();
  const lang = await getLang();

  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex h-[72px] max-w-[1128px] items-center gap-2 px-4">
        <Link href="/" className="mr-auto flex items-center gap-2 text-xl font-bold text-primary">
          <Logo /> <span className="hidden sm:inline">{APP_NAME}</span>
        </Link>
        {/* the three sections below, LinkedIn's "Articles · People · Jobs" */}
        <nav className="hidden items-center md:flex" aria-label={t("Explore")}>
          {[
            { href: "#content", label: "Articles", Icon: ArticleIcon },
            { href: "#people", label: "People", Icon: NetworkIcon },
            { href: "#jobs", label: "Jobs", Icon: JobsIcon },
          ].map(({ href, label, Icon }) => (
            <a key={href} href={href} className="flex w-20 flex-col items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground">
              <Icon className="size-6" /> {t(label)}
            </a>
          ))}
        </nav>
        <span className="mx-2 hidden h-9 w-px bg-black/15 md:block" />
        <Link href="/register" className="rounded-full px-4 py-2.5 text-base font-semibold text-black/75 hover:bg-black/5">{t("Join now")}</Link>
        <Link href="/login" className="rounded-full px-5 py-2 text-base font-semibold text-primary ring-1 ring-primary ring-inset hover:bg-primary-soft hover:ring-2">{t("Sign in")}</Link>
      </header>

      <main>
        {/* the welcome */}
        <section className="mx-auto grid max-w-[1128px] grid-cols-[minmax(0,1fr)] items-center gap-8 px-4 pt-6 pb-12 md:grid-cols-2 md:pt-14">
          <div>
            <h1 className="max-w-[560px] text-[34px] leading-[1.15] font-extralight text-[#526a6e] md:text-[56px]">
              {t("Welcome to your professional community")}
            </h1>
            <div className="mt-8 max-w-[400px] space-y-3">
              <Link href="/login" className="flex h-12 items-center justify-center rounded-full bg-primary text-base font-semibold text-white hover:bg-primary-hover">
                {t("Sign in with email")}
              </Link>
              <Link href="/register" className="flex h-12 items-center justify-center rounded-full text-base font-semibold text-black/75 ring-1 ring-black/60 ring-inset hover:bg-black/5">
                {t("New to Linkup? Join now")}
              </Link>
              <p className="pt-2 text-center text-xs text-muted-foreground">
                {t("By joining you agree to Linkup’s rules: be kind, be real, keep it professional.")}
              </p>
            </div>
          </div>
          <HeroPreview t={t} />
        </section>

        <Band id="content" title={t("Explore collaborative articles")} text={t("We’re unlocking community knowledge in a new way. People share their experience in posts, and you learn from it.")}>
          <div className="flex flex-wrap gap-3">
            {TOPICS.map((topic) => <Link key={topic} href="/register" className={pill}>{t(topic)}</Link>)}
          </div>
        </Band>

        <Band id="jobs" title={t("Find the right job or internship for you")} white>
          <div className="flex flex-wrap gap-3">
            {JOB_SEARCHES.map((job) => <Link key={job} href="/register" className={pill}>{t(job)}</Link>)}
          </div>
          <JobRowPreview t={t} />
        </Band>

        {/* "Post your job" band */}
        <section className="bg-[#f1ece5] px-4 py-14 text-center">
          <h2 className="text-[28px] leading-tight font-light text-[#b24020] md:text-[32px]">{t("Post your job for millions of people to see")}</h2>
          <Link href="/register" className="mt-5 inline-block rounded-full px-6 py-2.5 text-base font-semibold text-primary ring-1 ring-primary ring-inset hover:bg-primary-soft hover:ring-2">
            {t("Post a job")}
          </Link>
        </section>

        <section id="people" className="mx-auto grid max-w-[1128px] grid-cols-[minmax(0,1fr)] gap-10 px-4 py-16 md:grid-cols-2">
          <div>
            <div className="max-w-[420px]"><PeoplePreview t={t} /></div>
            <h2 className="mt-6 text-[28px] leading-tight font-light text-black/90">{t("Connect with people who can help")}</h2>
            <Link href="/register" className={`mt-5 inline-block ${pill}`}>{t("Find people you know")}</Link>
          </div>
          <div>
            <div className="max-w-[420px]"><LearnPreview t={t} /></div>
            <h2 className="mt-6 text-[28px] leading-tight font-light text-black/90">{t("Learn the skills you need to succeed")}</h2>
            <Link href="/register" className={`mt-5 inline-block ${pill}`}>{t("Start learning")}</Link>
          </div>
        </section>

        {/* who it is for: three rows that look like LinkedIn's grey buttons */}
        <section className="bg-[#f3f2f0] px-4 py-16">
          <div className="mx-auto grid max-w-[1128px] grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2">
            <div>
              <h2 className="text-[32px] leading-tight font-light text-[#b24020]">{t("Who is Linkup for?")}</h2>
              <p className="mt-3 text-xl font-light text-black/75">{t("Anyone looking to navigate their professional life.")}</p>
            </div>
            <ul className="space-y-3">
              {WHO_FOR.map((item) => (
                <li key={item}>
                  <Link href="/register" className="flex items-center justify-between rounded-lg bg-[#e8e5e0] px-6 py-4 text-lg font-semibold text-black/75 hover:bg-[#dedad3]">
                    {t(item)} <ChevronRightIcon className="size-6" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* "Join your colleagues": the people already here, then the button */}
        <section className="mx-auto max-w-[1128px] px-4 py-16">
          <h2 className="max-w-[560px] text-[32px] leading-tight font-light text-black/90 md:text-[40px]">{t("Join your colleagues, classmates, and friends on Linkup.")}</h2>
          <div className="mt-6"><PeopleStrip t={t} /></div>
          <Link href="/register" className="mt-8 inline-block rounded-full bg-primary px-6 py-3 text-base font-semibold text-white hover:bg-primary-hover">{t("Get started")}</Link>
        </section>
      </main>

      <footer className="bg-[#f3f2f0] px-4 py-8">
        <div className="mx-auto flex max-w-[1128px] flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5 font-semibold text-foreground"><Logo className="size-5 rounded-sm text-[10px]" /> {APP_NAME} © {new Date().getFullYear()}</span>
          <Link href="/login" className="hover:text-primary hover:underline">{t("Sign in")}</Link>
          <Link href="/register" className="hover:text-primary hover:underline">{t("Join now")}</Link>
          {/* guests can pick the language too: the same cookie as Settings → Language */}
          <div className="ml-auto w-56"><LanguageForm lang={lang} compact /></div>
        </div>
      </footer>
    </div>
  );
}

// one section: title (and text) on the left, the pills on the right; grey or white background
function Band({ id, title, text, white = false, children }: { id: string; title: string; text?: string; white?: boolean; children: React.ReactNode }) {
  return (
    <section id={id} className={white ? "bg-white px-4 py-14" : "bg-[#f3f2f0] px-4 py-14"}>
      <div className="mx-auto grid max-w-[1128px] grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="text-[28px] leading-tight font-light text-black/90 md:text-[32px]">{title}</h2>
          {text && <p className="mt-3 text-base text-black/70">{text}</p>}
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}
