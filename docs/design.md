# Design

We copy the look of the real LinkedIn (desktop web, 2025–2026) as closely as we can: layout, sizes, colours, fonts, cards, icons in the same places, the same small details (hover greys, pill buttons, "•" separators). The ТЗ grades it under "UI: схожесть с LinkedIn".

When something isn't written here: open the same page on linkedin.com, measure it in DevTools, copy the value, and add it to this file.

Only one thing is ours: **the logo and name**. Our mark is in `shared/ui/logo.tsx` (blue rounded square, white "Lc"). Don't download LinkedIn's logo, icons or photos; icons are our own inline SVGs in `shared/ui/icons.tsx`, drawn in LinkedIn's style (24 px, 1.8 stroke, rounded). **No emoji in the interface** (Ibrohim, 19 Dec): a reaction, a check mark or a badge is an SVG. The six reaction icons are in `features/posts/components/reactions.tsx`.

Overlays are **shadcn/ui** components (copied into `shared/ui`, built on `radix-ui`): `Dialog` for every modal (`Modal` wraps it), `DropdownMenu` for "Me ▾", "•••" and "More", `HoverCard` for the reactions popup, `Tooltip` for icon buttons (`TooltipButton`; a button without onClick is a "coming soon" one).

Tokens already live in `web/app/globals.css` and Tailwind classes use them (`bg-primary`, `text-muted-foreground`, `ring-border`...). Use the classes; never type a hex colour in a component.

## 1. Colours

| Token / class | Value | Where |
|---|---|---|
| `bg-background` | `#f4f2ee` | page behind the cards |
| `bg-card` | `#ffffff` | every card, header, modal |
| `text-foreground` | `rgba(0,0,0,0.9)` | names, titles, post text |
| `text-muted-foreground` | `rgba(0,0,0,0.6)` | headlines, times, counts, labels |
| tertiary text | `rgba(0,0,0,0.45)` (`text-black/45`) | "•" separators, placeholders |
| `text-primary` / `bg-primary` | `#0a66c2` | links, primary buttons, active tab underline on blue pages |
| `hover:bg-primary-hover` | `#004182` | primary button hover |
| `bg-primary-soft` | `#e8f3ff` | outline button hover, unread notification row |
| `text-like` | `#378fe9` | "Like" after liking (icon + label) |
| `text-success` | `#057642` | "Applied ✓", online dot |
| `text-danger` | `#cc1016` | form errors, delete |
| `bg-badge` | `#cb112d` | red counter in the header |
| `ring-border` | `#e0dfdc` | card outline, dividers (`border-b`) |
| `bg-input` | `#edf3f8` | header search field |
| hover grey | `rgba(0,0,0,0.08)` (`hover:bg-black/8`) | ghost buttons, menu rows, post actions |
| avatar fallback | `#d0e2f5` bg, `#004182` letters | `Avatar` without a photo |

## 2. Type

Font: the system stack (`font-sans`): `-apple-system, system-ui, "Segoe UI", Roboto, "Helvetica Neue", ...`. Same as LinkedIn. No web fonts.

| Use | Size / line | Weight | Class |
|---|---|---|---|
| profile name | 24 / 30 px | 600 | `text-2xl font-semibold` |
| card title ("About", "Experience") | 20 / 28 px | 600 | `text-xl font-semibold` |
| page title (login "Sign in") | 32 / 40 px | 600 | `text-[32px] font-semibold` |
| name in a post / list | 14 / 20 px | 600 | `text-sm font-semibold` |
| body, post text | 14 / 20 px | 400 | `text-sm` |
| headline under a name, time | 12 / 16 px | 400 | `text-xs text-muted-foreground` |
| nav label in header | 12 / 16 px | 400 | `text-xs` |
| button | 16 px (md), 14 px (sm) | 600 | from `Button` |

Never bold more than names, titles and buttons. Long post text: `whitespace-pre-line`, after 3 lines cut with "…more" (`line-clamp-3` + a button).

## 3. Spacing and sizes

- 4 px grid (Tailwind steps). Inside a card: `p-4` (16 px) on phones, `p-6` (24 px) for profile sections on `md:`.
- Space between cards in a column: `space-y-2` (8 px). Between columns: `gap-6` (24 px).
- Content width: `max-w-[1128px] mx-auto`. Header uses the same width.
- Card: `rounded-lg` (8 px), `ring-1 ring-border`, no shadow. Phone (< 640 px): cards go edge to edge, `rounded-none`, ring only top/bottom.
- Menus and modals: `shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_4px_12px_rgba(0,0,0,0.15)]`, radius 8 px.
- Avatar sizes: header 24, comment 32, post / list 48, mini profile 72, people card 104, profile page 152 (with 4 px white ring over the cover).
- Cover heights: mini profile 56, people card 62, profile page 200 (`md:`), 100 on phones.

## 4. Components (in `shared/ui`)

| Component | Exact look |
|---|---|
| `Button` primary | pill, `bg-primary` white text, h 32 (sm) / 40 (md), px 16 / 24, hover darker blue |
| `Button` outline | pill, 1 px blue ring + blue text; hover: 2 px ring + `bg-primary-soft` |
| `Button` ghost | grey text, no border, hover `bg-black/8` and dark text: post actions, "Show all", menu rows |
| Icon button | 40 px circle, ghost colours (close ×, "…" menu) |
| `Card` | see §3. Card header row: title left, ghost icon buttons (✎, +) right |
| `Input` | h 40, 1 px `rgba(0,0,0,0.6)` border, radius 4, focus: 2 px blue inside ring; error: red border + red bold text under it |
| `Field` | grey label (14 px) above, error under |
| `Modal` | centred, max-w 552, white, top bar with title 20 px + × button, body `p-6`, footer with primary "Save" on the right and a top border |
| `Avatar` | round, photo `object-cover`, initials fallback |
| `Tag` (skills, job type) | grey pill, 14 px semibold |
| `CountBadge` | red pill 16 px high, white 11 px number, "9+" above 9, sits on the icon's top right |
| `Skeleton` | `bg-black/8 animate-pulse`, same shape as the real block |
| divider with text | thin line + small grey text in the middle (comment list, "or") |

## 5. Header (52 px, white, 1 px bottom border, sticky)

```
[Lc] [🔍 Search          ]          🏠      👥        💼    💬        🔔        (o)   |
                                    Home  My Network  Jobs  Messaging  Notifications  Me ▾
```

- Logo 34 px square, 8 px left of the search.
- Search: 280 px wide, h 34, `bg-input`, radius 4, grey icon 16 px, placeholder "Search"; on focus grows to 380 px.
- Nav item: 80 px wide, icon 24 px above a 12 px label, grey; hover dark; active: dark + 2 px dark line at the very bottom.
- "Me": 24 px avatar above "Me ▾", a 1 px divider on its left. Menu (288 px): avatar 56 + name + headline, "View profile" outline pill full width, divider, "Sign out".
- Below 768 px: header = logo, search (flexible), avatar; the 5 nav items move to a 56 px bar fixed at the bottom (icon + 11 px label).

## 6. Pages

### /feed (3 columns on `lg:`: 225 · 555 · 300, one column below)

- **Left, mini profile card:** cover 56 px, avatar 72 px centred over its bottom edge, name 16 px semibold (link to profile), headline 12 px grey, divider, "Connections" row with blue number on the right, divider, "Saved items" row (bonus). Sticky at `top-[68px]`.
- **Middle, "Start a post" card:** avatar 48 + a grey-bordered pill "Start a post" (h 48) that opens the post window; under it Video (green), Photo (blue), Write article (orange). Video and Photo open the media editor.
- **Post window:** avatar 56 + name ▾, grey pills "Post to Anyone ▾", "Comments: Anyone ▾", "Add collaborators"; a dismissable blue tip; borderless 18 px text box; tools row: Media, Celebrate an occasion, "+" → Event, Job, Poll, Document (coming soon), "×"; bottom: clock (schedule, coming soon) and "Post" (grey until there is text or a picture). Media → "Editor" (empty: drawing, "Select files to begin", "Upload from computer"; with a picture: preview, "1 of 1", delete, +, Back / Next). Celebrate → "Choose an occasion" (5 rows with →, Back).
- **Post card:** header row: avatar 48, name semibold + "• 1st" grey, headline 12 px (1 line, ellipsis), "2h • 🌐" 12 px grey; "…" icon button top right (edit / delete on own posts). Text 14 px `px-4`. Image full card width, `max-h-[600px] object-cover`. Action row (LinkedIn 2026): icon + count buttons on the left: Like (holding the mouse 0.5 s opens the six reactions: Like, Celebrate, Support, Love, Insightful, Funny), Comment, Repost and Send (coming soon); on the right up to 3 small reaction icons. After reacting, the button shows that reaction's icon and colour.
- **Comments:** under the actions; my avatar 32 + rounded input "Add a comment…"; each comment: avatar 32, grey rounded box (`bg-[#f2f2f2] rounded-lg p-3`) with name semibold, headline 12 px, text; time on the right of the name.
- **Right, "People you may know" / "Add to your feed" card:** title 16 px semibold, rows: avatar 48, name, headline (2 lines max), outline pill "+ Connect".

### /profile/[id] (2 columns on `lg:`: 804 · 300)

- **Top card:** cover 200 px (grey `#a0b4b7` if none), avatar 152 with 4 px white ring overlapping the cover by half, edit ✎ icon button top right of the card (own profile). Name 24 px semibold, headline 16 px, "Dushanbe, Tajikistan • Contact info" 14 px grey, "500+ connections" blue semibold. Buttons row: own: "Open to" primary, "Add profile section" outline; others: "Connect" primary (or "Pending" outline disabled, or "Message" primary + "More" outline).
- **About:** title + ✎, text with "…see more" after 3 lines.
- **Experience / Education:** title + "+" and "✎" icon buttons. Each item: 48 px square company letter logo (grey), title semibold, company 14 px, dates 12 px grey ("Sep 2025 – Present · 4 mos"), description; items separated by a divider.
- **Skills:** each skill a row with the name semibold; on own profile a × per row and "+ Add skill".
- **Right column:** "People you may know" (same as feed).

### /network

Left card "Manage my network" (rows: Connections with count, … ). Right: "Invitations" card (avatar 72, name, headline, "Ignore" ghost + "Accept" outline pill), then "People you may know" as a grid of cards: `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`, card = cover 62 px, avatar 104 centred, name, headline (2 lines), "+ Connect" outline pill full width at the bottom.

### /jobs and /jobs/[id]

- List (on `lg:` left 40 % of a split card, right side shows the selected job): row = 56 px square company letter logo, title blue semibold 16 px (hover underline), company 14 px, location grey, "2 days ago" green-grey 12 px, "Applied" green when applied. Selected row: 2 px blue left border, light blue bg.
- Detail: company + location + time 14 px grey, title 24 px semibold, type `Tag` (Remote / On-site / Hybrid), "Apply" primary pill md, then "About the job" 20 px semibold and the requirements as a bulleted list.
- Apply modal: "Apply to <company>", cover letter textarea, CV link input, "Submit application" primary.

### /messages (one card, full height: `h-[calc(100vh-120px)]`)

Left 1/3 (on `md:`): title "Messaging" + search field; rows: avatar 56, name semibold, last message 14 px grey one line, date 12 px on the right; selected row: 2 px green left border + `bg-[#e8f3ff]`. Right 2/3: top bar with name + headline; messages area; bottom: 1 px top border, auto-growing textarea "Write a message…", "Send" primary pill sm (disabled when empty). Bubbles (ТЗ wants sides): mine right `bg-primary text-white rounded-2xl rounded-br-sm`, theirs left `bg-[#f2f2f2] rounded-2xl rounded-bl-sm`, time 12 px grey under a group. Phone: list OR chat with a back arrow.

### /notifications (3 columns like /feed: mini card · list · ad space hidden)

Top: "Mark all as read" link right. Rows: unread `bg-primary-soft` with a blue dot on the left, avatar 48, text 14 px ("**Aziz Karimov** liked your post: "Started a LinkedIn clone…"), time 12 px grey on the right, "…" button on hover. Divider between rows.

### /search

One card, title "People" 20 px; rows like network list: avatar 56, name blue-ish semibold (hover underline), "• 2nd", headline, location grey; "Connect" / "Message" outline pill on the right.

### /login, /register

White page (no grey). Our logo + name 32 px top left. Login: card 352 px wide with shadow (§3 menu shadow), "Sign in" 32 px, "Stay updated on your professional world" 14 px, inputs h 52 with floating feel, "Forgot password?" blue link (does nothing yet), "Sign in" primary pill h 52 full width. Under the card: "New to Linkedin_clone? **Join now**". Register: heading 32 px centred "Make the most of your professional life", the same card.

## 7. States

- **Loading:** skeleton in the page's shape (post card skeleton: circle 48 + two lines + 3 text lines). No spinners on pages; a small spinner only inside a pressed button.
- **Empty:** a card with one sentence and one action ("No posts yet. Start the first one." + button).
- **Error:** a card with "Something went wrong", the message, and "Try again" outline pill.
- **Disabled:** 50 % opacity, no hover.
- **Focus:** 2 px blue outline with 2 px offset on every interactive element (keyboard users).

## 8. Motion

Only small: hover colour 150 ms, menu / modal fade + 4 px slide 150 ms, like icon a short scale-up. Respect `prefers-reduced-motion`.
