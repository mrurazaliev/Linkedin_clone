import Link from "next/link";
import { ConnectButton } from "@/features/network";
import { UserCard } from "@/features/search";
import { api } from "@/shared/api/server";
import type { FeedPage, Connection, Job, Post, UserCard as Person } from "@/shared/api/types";
import { fullName, timeAgo } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";
import { Avatar } from "@/shared/ui/avatar";
import { buttonVariants } from "@/shared/ui/button";
import { Card, CardTitle } from "@/shared/ui/card";
import { EmptyState } from "@/shared/ui/empty-state";
import { getT } from "@/shared/lib/i18n-server";

export const metadata = { title: "Search" };

type Props = { searchParams: Promise<{ q?: string; type?: string }> };
const TYPES = [
  { name: "people", label: "People" },
  { name: "posts", label: "Posts" },
  { name: "jobs", label: "Jobs" },
];

// /search?q=dev&type=people|posts|jobs, like LinkedIn: pills on top to pick what to search, then the results.
// People: the API matches the name or the headline. Posts and jobs: their text, filtered here
export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const type = TYPES.some((t) => t.name === params.type) ? params.type! : "people";

  if (!query) {
    return (
      <Card className="mx-auto max-w-[804px] p-6">
        <CardTitle className="text-base">Search for people, posts and jobs</CardTitle>
        <p className="mt-1 text-muted-foreground">Type a name, a job title or a word in the search box at the top, for example “developer”.</p>
      </Card>
    );
  }

  const words = query.toLowerCase();
  let results: React.ReactNode;
  if (type === "posts") {
    // the newest 50 posts I may see (the API gives at most 50 at once)
    const posts = (await api<FeedPage>("/api/posts?limit=50")).posts.filter((post) => post.text.toLowerCase().includes(words));
    results = <PostResults posts={posts} query={query} />;
  } else if (type === "jobs") {
    const jobs = (await api<Job[]>("/api/jobs")).filter((job) => `${job.title} ${job.company} ${job.location}`.toLowerCase().includes(words));
    results = <JobResults jobs={jobs} query={query} />;
  } else {
    results = <PeopleResults query={query} />;
  }

  return (
    <div className="mx-auto max-w-[804px] space-y-3">
      <nav aria-label="What to search" className="flex gap-2 px-3 sm:px-0">
        {TYPES.map((t) => (
          <Link key={t.name} href={`/search?q=${encodeURIComponent(query)}&type=${t.name}`} aria-current={t.name === type ? "page" : undefined}
            className={cn("rounded-full px-3 py-1 font-semibold ring-1 ring-black/60 ring-inset hover:bg-black/5",
              t.name === type && "bg-success text-white ring-success hover:bg-success/90")}>
            {t.label}
          </Link>
        ))}
      </nav>
      {results}
    </div>
  );
}

// people get the button LinkedIn shows: Message (connected), Accept on their profile (they asked me),
// Pending (I asked them, click to withdraw) or + Connect
async function PeopleResults({ query }: { query: string }) {
  const t = await getT();
  const [people, connections, sent, requests] = await Promise.all([
    api<Person[]>(`/api/users/search?q=${encodeURIComponent(query)}`),
    api<Connection[]>("/api/connections"),
    api<Connection[]>("/api/connections/sent"),
    api<Connection[]>("/api/connections/requests"),
  ]);
  const connectedIds = connections.map((connection) => connection.user.id);

  function action(person: Person) {
    if (connectedIds.includes(person.id)) {
      return <Link href={`/messages?with=${person.id}`} className={buttonVariants({ variant: "outline" })}>{t("Message")}</Link>;
    }
    if (requests.some((request) => request.user.id === person.id)) {
      return <Link href="/network?tab=invitations" className={buttonVariants({ variant: "outline" })}>{t("Accept")}</Link>;
    }
    const mine = sent.find((request) => request.user.id === person.id);
    return <ConnectButton userId={person.id} requestId={mine?.id ?? null} className="w-32" />;
  }

  return (
    <Card className="p-4">
      <CardTitle className="text-base">People · {people.length} result{people.length === 1 ? "" : "s"}</CardTitle>
      {people.length ? (
        <ul className="mt-1 divide-y">
          {people.map((person) => <UserCard key={person.id} user={person} action={action(person)} />)}
        </ul>
      ) : (
        <EmptyState text={`No people match “${query}”. Try a shorter name or another job title.`} />
      )}
    </Card>
  );
}

function PostResults({ posts, query }: { posts: Post[]; query: string }) {
  return (
    <Card className="p-4">
      <CardTitle className="text-base">Posts · {posts.length} result{posts.length === 1 ? "" : "s"}</CardTitle>
      {posts.length ? (
        <ul className="mt-1 divide-y">
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/feed#post-${post.id}`} className="flex gap-3 py-3 hover:bg-black/5">
                <Avatar user={post.author} className="size-12" />
                <span className="min-w-0">
                  <span className="block font-semibold">{fullName(post.author)} <span className="text-xs font-normal text-muted-foreground">· {timeAgo(post.createdAt)}</span></span>
                  <span className="line-clamp-3 block">{post.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState text={`No posts mention “${query}”.`} action={{ href: "/feed", label: "Go to feed" }} />
      )}
    </Card>
  );
}

function JobResults({ jobs, query }: { jobs: Job[]; query: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <CardTitle className="text-base">Jobs · {jobs.length} result{jobs.length === 1 ? "" : "s"}</CardTitle>
        <Link href={`/jobs?q=${encodeURIComponent(query)}`} className="font-semibold text-primary hover:underline">Open in Jobs</Link>
      </div>
      {jobs.length ? (
        <ul className="mt-1 divide-y">
          {jobs.map((job) => (
            <li key={job.id}>
              <Link href={`/jobs/${job.id}?q=${encodeURIComponent(query)}`} className="block py-3 hover:bg-black/5">
                <span className="block text-base font-semibold text-primary">{job.title}</span>
                <span className="block">{job.company}</span>
                <span className="block text-muted-foreground">{job.location}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState text={`No jobs match “${query}”.`} action={{ href: "/jobs", label: "Browse all jobs" }} />
      )}
    </Card>
  );
}
