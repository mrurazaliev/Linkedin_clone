/* eslint-disable @next/next/no-img-element -- small local seed photos, no next/image config */
import { CheckIcon, CommentIcon, JobsIcon, LikeIcon, PinIcon, RepostIcon, SendIcon } from "@/shared/ui/icons";
import { cn } from "@/shared/lib/utils";

// The landing page's pictures are small pieces of the real site (a post, a job, people cards)
// with the sample people's photos: they show what Linkup looks like instead of drawn cartoons.
type T = (text: string) => string;

const PEOPLE = {
  madina: { name: "Madina Sharipova", headline: "HR manager · Hiring developers in Central Asia", photo: "/seed/avatar-45.jpg" },
  aziz: { name: "Aziz Karimov", headline: "Backend engineer · Node.js, PostgreSQL", photo: "/seed/avatar-13.jpg" },
  fotima: { name: "Fotima Nazarova", headline: "Frontend developer · React, Tailwind CSS", photo: "/seed/avatar-47.jpg" },
  ibrohim: { name: "Ibrohim Rahimov", headline: "Full-stack developer · Next.js, Node.js", photo: "/seed/avatar-12.jpg" },
  rustam: { name: "Rustam Yusupov", headline: "Mobile developer · Flutter", photo: "/seed/avatar-15.jpg" },
  nilufar: { name: "Nilufar Ahmedova", headline: "UI/UX designer", photo: "/seed/avatar-44.jpg" },
};

const card = "rounded-xl bg-white ring-1 ring-black/10 shadow-[0_8px_24px_rgb(0_0_0/0.08)]";

function Photo({ src, className }: { src: string; className?: string }) {
  return <img src={src} alt="" className={cn("shrink-0 rounded-full object-cover", className)} />;
}

// the welcome: a post from the feed, a job over its corner and a "new connection" note
export function HeroPreview({ t }: { t: T }) {
  const { madina, aziz } = PEOPLE;
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-[520px] pt-12 pb-28 select-none sm:pb-16">
      <div className={cn(card, "mr-10 p-4")}>
        <div className="flex gap-3">
          <Photo src={madina.photo} className="size-12" />
          <div className="min-w-0">
            <p className="font-semibold">{madina.name}</p>
            <p className="truncate text-xs text-muted-foreground">{t(madina.headline)}</p>
            <p className="text-xs text-muted-foreground">2 {t("h")}</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-relaxed">
          {t("We’re hiring two frontend developers in Dushanbe. React, TypeScript, a friendly team and remote Fridays. Send me a message!")}
        </p>
        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="flex size-4 items-center justify-center rounded-full bg-like text-white"><LikeIcon className="size-2.5" /></span>
          48 · 12 {t("comments")}
        </div>
        <div className="mt-2 grid grid-cols-4 border-t border-black/10 pt-1 text-xs font-semibold text-muted-foreground">
          {[{ Icon: LikeIcon, label: "Like" }, { Icon: CommentIcon, label: "Comment" }, { Icon: RepostIcon, label: "Repost" }, { Icon: SendIcon, label: "Send" }].map(({ Icon, label }) => (
            <span key={label} className="flex items-center justify-center gap-1 py-2"><Icon className="size-4" /> <span className="hidden sm:inline">{t(label)}</span></span>
          ))}
        </div>
      </div>

      {/* the job, over the post's lower right corner */}
      <div className={cn(card, "absolute right-0 bottom-0 w-[220px] p-3 sm:w-[260px] sm:p-4")}>
        <div className="flex gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-[#0a66c2] text-sm font-bold text-white">SD</span>
          <div className="min-w-0">
            <p className="font-semibold text-primary">Frontend developer</p>
            <p className="text-sm">Somon Digital</p>
            <p className="flex items-center gap-1 text-xs text-muted-foreground"><PinIcon className="size-3" /> {t("Dushanbe")} · {t("Remote")}</p>
          </div>
        </div>
        <span className="mt-3 flex h-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-white">{t("Apply")}</span>
      </div>

      {/* the note, over the post's top left corner */}
      <div className={cn(card, "absolute top-0 -left-1 flex items-center gap-2 rounded-full py-1.5 pr-4 pl-1.5 sm:-left-4")}>
        <Photo src={aziz.photo} className="size-8" />
        <span className="text-xs"><b className="font-semibold">Aziz</b> {t("accepted your invitation")}</span>
        <CheckIcon className="size-4 text-success" />
      </div>
    </div>
  );
}

// "Connect with people who can help": three people cards like on My Network
export function PeoplePreview({ t }: { t: T }) {
  return (
    <div aria-hidden className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 select-none">
      {[PEOPLE.fotima, PEOPLE.ibrohim, PEOPLE.nilufar].map((person, i) => (
        <div key={person.name} className="overflow-hidden rounded-lg bg-white text-center ring-1 ring-black/10">
          <div className={cn("h-10", ["bg-[#a0b4b7]", "bg-[#c4d4e4]", "bg-[#e7d8c9]"][i])} />
          <Photo src={person.photo} className="mx-auto -mt-7 size-14 ring-2 ring-white" />
          <p className="mt-1 truncate px-2 text-sm font-semibold">{person.name.split(" ")[0]}</p>
          <p className="line-clamp-2 h-8 px-2 text-[11px] leading-4 text-muted-foreground">{t(person.headline)}</p>
          <span className="mx-2 my-2 block rounded-full py-1 text-xs font-semibold text-primary ring-1 ring-primary">{t("Connect")}</span>
        </div>
      ))}
    </div>
  );
}

// "Learn the skills you need": a post with a photo, someone sharing what they learned
export function LearnPreview({ t }: { t: T }) {
  const { rustam } = PEOPLE;
  return (
    <div aria-hidden className="overflow-hidden rounded-lg bg-white ring-1 ring-black/10 select-none">
      <div className="flex items-center gap-2 p-3">
        <Photo src={rustam.photo} className="size-9" />
        <div className="min-w-0">
          <p className="text-sm font-semibold">{rustam.name}</p>
          <p className="truncate text-[11px] text-muted-foreground">{t("How I moved from Flutter to the web in 30 days: my notes")}</p>
        </div>
      </div>
      <img src="/seed/post-phone.jpg" alt="" className="aspect-[16/7] w-full object-cover" />
    </div>
  );
}

// "Join your colleagues": the people already here, as a row of photos
export function PeopleStrip({ t }: { t: T }) {
  const people = Object.values(PEOPLE);
  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-3">
        {people.map((person) => <Photo key={person.name} src={person.photo} className="size-11 ring-2 ring-white" />)}
      </div>
      <p className="text-sm text-muted-foreground">
        <b className="font-semibold text-foreground">Ibrohim, Fotima</b> {t("and others are already on Linkup")}
      </p>
    </div>
  );
}

// a job search row for "Find the right job": what a result looks like
export function JobRowPreview({ t }: { t: T }) {
  return (
    <div aria-hidden className="mt-6 hidden items-center gap-3 rounded-lg bg-white p-3 ring-1 ring-black/10 select-none md:flex">
      <span className="flex size-10 items-center justify-center rounded-md bg-primary-soft text-primary"><JobsIcon className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-primary">Backend engineer (Node.js)</p>
        <p className="text-sm text-muted-foreground">Pamir Soft · {t("Khujand")} · {t("Hybrid")}</p>
      </div>
      <span className="text-xs font-semibold text-success">{t("Actively recruiting")}</span>
    </div>
  );
}
