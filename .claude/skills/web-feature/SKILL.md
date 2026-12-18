---
name: web-feature
description: Add a page, component or server action in web/ the way this repo does it (features/<module> with components, actions.ts, index.ts; Server Component pages; api() from shared/api/server.ts). Use for any frontend work in web/.
---

# Web feature

## Where things go

```
web/features/<module>/
  components/<name>.tsx   kebab-case file, PascalCase named export
  actions.ts              "use server": call api(), then revalidatePath()
  index.ts                export only what pages use
web/app/(main)/<page>/page.tsx   Server Component: loads data, renders feature components
web/shared/api/types.ts          add the response type here
```

Pages import from `@/features/<module>` only. A feature never imports another feature's inner files.

## Page

```tsx
import { api } from "@/shared/api/server";
import type { Post } from "@/shared/api/types";
import { CreatePost, PostCard } from "@/features/posts";

export default async function FeedPage() {
  const posts = await api<Post[]>("/api/posts");
  return (
    <main className="mx-auto max-w-xl space-y-3 p-3">
      <CreatePost />
      {posts.map((post) => <PostCard key={post.id} post={post} />)}
    </main>
  );
}
```

## Server action + form

```ts
"use server";

import { revalidatePath } from "next/cache";
import { api, ApiError } from "@/shared/api/server";

export type FormState = { errors?: Record<string, string>; message?: string } | null;

export async function createPost(_: FormState, formData: FormData): Promise<FormState> {
  try {
    await api("/api/posts", { method: "POST", body: { text: formData.get("text"), imageUrl: formData.get("imageUrl") } });
  } catch (error) {
    if (error instanceof ApiError) return { errors: error.errors, message: error.message };
    throw error;
  }
  revalidatePath("/feed");
  return null;
}
```

The client form uses `useActionState(createPost, null)` and shows `state.errors.<field>` under each field.

## Rules

- Look like the real LinkedIn page: sizes, colours and layout from `docs/design.md`. Our own logo, own SVG icons.

- `"use client"` only on the component that needs state, events or polling.
- Polling: `setInterval` calling a server action (the browser can't read the httpOnly token). Clear it on unmount.
- Every `(main)` page: `loading.tsx` (skeleton) and errors handled by `error.tsx`.
- Tailwind only; mobile first (375 px), then `md:` / `lg:`. Shared bits from `@/shared/ui`.
- `<img>` for user image URLs, not `next/image`.

## Check

`npm run dev`, click through at full width and 375 px, then `npm run build`.
