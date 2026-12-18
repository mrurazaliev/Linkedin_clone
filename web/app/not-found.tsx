import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-semibold">This page doesn’t exist</h1>
      <p className="mt-2 text-muted-foreground">Check the link, or go back to your feed.</p>
      <Link href="/feed" className="mt-6 inline-block rounded-full bg-primary px-5 py-2 font-semibold text-white hover:bg-primary-hover">Go to your feed</Link>
    </div>
  );
}
