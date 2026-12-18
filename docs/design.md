# Design

We copy the look of the real LinkedIn as closely as we can: same layout, spacing, colours, card style, header and page structure (ТЗ 3.9 "Layout как у LinkedIn", graded under UI). When unsure how something looks, open the same page on linkedin.com and match it.

Only one thing is ours: **the logo and name**. Draw our own mark (a blue rounded square with "in"-style white letters of our own, or the text "Linkedin_clone") in `shared/ui/logo.tsx`. Don't download LinkedIn's logo, icons or images; draw icons as inline SVG in `shared/ui/icons.tsx`.

## Tokens (put them in `app/globals.css`)

| Token | Value | Where |
|---|---|---|
| page background | `#f4f2ee` | `body` |
| card | `#ffffff`, border `1px #e0dfdc` (or `ring-1 ring-black/10`), radius `8px` | every block |
| text | `rgba(0,0,0,0.9)` main, `rgba(0,0,0,0.6)` secondary | |
| primary blue | `#0a66c2`, hover `#004182` | buttons, links, active nav |
| like blue | `#378fe9` | liked thumb |
| green "open" / online | `#057642` | |
| unread notification bg | `#e8f3ff` | notifications list |
| badge red | `#cb112d` | header counter |
| font | `-apple-system, system-ui, "Segoe UI", Roboto, "Helvetica Neue", sans-serif`, 14 px base | |

Buttons are pills (`rounded-full`): primary = solid blue white text; secondary = blue 1 px outline blue text; ghost = grey text, grey hover background.

## Header (52 px, white, bottom border)

`[logo] [search 280px, grey #edf3f8, rounded]  ......  Home · My Network · Jobs · Messaging · Notifications · Me ▾`

- Each nav item: icon 24 px above a 12 px label; active one has dark text and a 2 px dark underline.
- Content width 1128 px, centred.
- Under 768 px: labels hidden, icons only; search becomes an icon that opens a full-width field.

## Pages

| Page | Layout like LinkedIn |
|---|---|
| `/feed` | 3 columns on `lg:` (225 px · 555 px · 300 px). Left: mini profile card (cover strip, avatar overlapping, name, headline, connections count). Middle: "Start a post" card, then posts. Right: "People you may know" card. One column on mobile. |
| post card | avatar 48 px, name bold + headline grey + "2h •" ; text; full-width image; counts row ("👍 12 · 3 comments"); action row Like · Comment (· Repost · Send greyed for later). |
| `/profile/[id]` | 2 columns: main 804 px (top card with cover 200 px, avatar 152 px over the cover's bottom left, name 24 px, headline, location grey, "N connections" blue, buttons) then About, Experience, Education, Skills cards; right column "People you may know". |
| `/network` | left "Manage my network" card, right: Invitations card, then grid of person cards (cover strip, avatar, name, headline, Connect button). |
| `/jobs`, `/jobs/[id]` | list on the left (company letter logo, title blue bold, company, location, "2 days ago"), detail on the right on `lg:`; separate page on mobile. "Apply" = primary pill; after apply "Applied ✓" disabled. |
| `/messages` | one card split 1/3 list · 2/3 chat. List items: avatar, name, last message, date. Chat: header with name, messages grouped by sender, input at the bottom with "Send". Mine right blue, theirs left grey (the ТЗ asks for sides). |
| `/notifications` | left mini card, middle list: unread rows light blue, avatar + bold name + text + time, "•••" menu space. "Mark all as read" link on top. |
| `/search` | one card with a list of people: avatar, name, headline, location, Connect / Message on the right. |
| `/login`, `/register` | white page, our logo top left, title "Sign in" / "Make the most of your professional life", centred 400 px form card, pill blue submit. |

## States

- Loading: grey skeleton blocks in the shape of the real card (`animate-pulse bg-black/5`), not spinners.
- Empty: a short sentence and one action ("No posts yet. Write the first one.").
- Error: a card with the message and "Try again".
