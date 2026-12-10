# The Block — Design

**Status:** Filled in by Massimo (`SwagBoy2000`) · colors and fonts are in `tailwind.config.js` · ready to tag `design-done`.

**Why this file exists.** This tracker is your tool. It should look like *your* tool — not a generic Kanban with default Tailwind blue. Twenty minutes of design decisions here will be visible on every screen for as long as you use this tracker.

**Who owns this.** You. Fill it in right after (or alongside) the PRD review in M2. Before you start M4 (`data-model`), this file should be filled in and the colors should already be in `tailwind.config.js`.

---

## 1. Mood / vibe

Dark and clean on the surface, loud and a little cocky in the copy: a board that hypes you up while it keeps you honest. The swag lives in the details (gold-chain accents, Old English blackletter titles, hip-hop iconography, street-crew microcopy), never in clutter.

**Design rule of thumb:** 90% clean dark UI, 10% hood flavor. The flavor goes in headings, icons, accents and microcopy; the layout, spacing and body text stay calm and readable.

References that capture the vibe:

- **Old English / blackletter lettering** as seen on classic hip-hop album covers, mixtape art and tattoo flash: the source for our headings and wordmark.
- **Gold chain and jewelry product shots on black velvet**: the source for the palette (deep black, warm gold, icy highlights).
- **Dark-mode music apps and Linear's dark UI**: the source for the "clean" half: flat surfaces, thin borders, generous spacing.

Anti-references — what we are explicitly **not** trying to look like:

- A default-Tailwind-blue, white-background Kanban (Trello / Jira look).
- Graffiti-wallpaper overload: loud spray-paint textures, brick backgrounds, cartoon bling, gradients everywhere. The only wall is a barely visible inverted graffiti layer; swag is an accent, not a wallpaper.
- Blackletter in body text or ALL CAPS blackletter: it becomes unreadable.

## 2. Color palette

These are the colors the build milestones will reference. They are already in `tailwind.config.js`, so use Tailwind utility classes (e.g. `bg-brand-primary`, `border-due-warning`).

### Brand

| Token | Hex | Where it shows up |
|---|---|---|
| `brand-primary` | `#D4AF37` (chain gold) | Header wordmark, "+" button fill, focus rings, column-header underline |
| `brand-accent` | `#E8B4A2` (rose gold) | Highlights, hover states, links, "Copy Context" button outline |
| `surface-page` | `#0B0B0C` (blacktop) | Page background |
| `surface-card` | `#16161A` (velvet) | Card, modal and Anchor Board background |
| `text-primary` | `#F2EFE9` (bone) | Body text, card titles |
| `text-muted` | `#8A8A93` (smoke) | Captions, dates, counts, placeholders |

Supporting (non-token) values: card borders use `#26262C`; on gold fills, text is `surface-page` black, never white.

### Task type (M6 `tag-style`)

| Token | Hex | When used |
|---|---|---|
| `type-feature` | `#E6B422` (24k gold) | Cards tagged `feature`: solid gold badge with black text and Lucide `Sparkles` icon |
| `type-bug` | `#D0151F` (blood red) | Cards tagged `bug`: solid blood-red badge with bone text and Lucide `Bug` icon |

Color is never the only signal: the icon and the text label always come along.

### Due-date states (M8 `due-tint`)

| Token | Hex | When used |
|---|---|---|
| `due-safe` | `#94A3B8` (chill slate) | Due tomorrow or later: calm slate badge, no card tint |
| `due-warning` | `#F97316` (orange) | Due today (under 24 h): faint orange card tint + orange border + `Clock` badge (orange, not amber, so it never reads as the gold feature color) |
| `due-overdue` | `#EF4444` (alarm red) | Past due: red card tint + red border + red glow + Lucide `Flame` badge ("2 days overdue"); brighter than the blood-red bug color so the two never get confused |
| `due-neutral` | `#D8A7B1` (light dusty rose) | Done (overrides date): rose border, muted title, `Check` badge |

Only urgent cards get a thick 3px left stripe: orange when due today, red when overdue. Calm (due later), done and undated cards keep a plain 1px border (done cards in light dusty rose). Feature/bug is shown only by the type badge. A small legend in the header explains the four colors.

Contrast check: bone on blacktop ≈ 17:1, gold on blacktop ≈ 9:1, smoke on velvet ≈ 5:1. All pass WCAG AA for their sizes.

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Heading | **UnifrakturMaguntia** (Google Fonts, blackletter) | The Old English look from album covers and tattoo lettering; it delivers the "gothic title" vibe instantly. |
| Body | **Inter** (Google Fonts) | Neutral, very readable at 14 px on dark backgrounds; it keeps the "clean" half of the vibe. |
| Monospace (tags, badges, code) | **JetBrains Mono** (Google Fonts) | Crisp for type badges, dates and the prompt-context preview; it feels like a tool, not a toy. |

Tailwind classes: `font-gothic`, `font-sans`, `font-mono`.

Sizes (adjusted for blackletter):

- Page title / wordmark: 32 px, blackletter, gold
- Column header ("To Do", "In Progress", "Review", "Done"): 22 px, blackletter, **title case, never uppercase**
- Card title: 14 px / medium, Inter
- Body: 14 px / regular, Inter
- Caption: 12 px / regular, `text-muted`, JetBrains Mono for dates and counts

Blackletter is only for the wordmark, column headers, the Anchor Board title and the modal title. Everything else is Inter.

## 4. Component principles

One short sentence per element. The modal and the anchor board should both feel like they came from this doc, whichever AI teammate generated them.

- **Cards:** Flat velvet (`surface-card`) with a 1px `#26262C` border; due-today and overdue cards add a 3px left stripe in their urgency color. On hover the border turns rose gold (an urgent stripe stays). No shadows.
- **Buttons:** Primary buttons are solid gold with black text, rounded-md and generous padding, turning rose gold on hover; secondary buttons are ghost buttons with a rose-gold outline. No gradients.
- **Modal:** Centered, max-w-md, velvet panel with a thin gold top border and a blackletter title, over a black backdrop at 70% opacity.
- **Empty states:** Dashed `#26262C` border, muted text, a faded Lucide `Disc3` (record) icon; confident, never sad.
- **Drag affordance (if used):** None. Status changes through a dropdown on the card, which keeps the board clean.
- **Hip-hop iconography (Lucide only):** Column headers each get one icon: To Do `Disc3`, In Progress `Mic`, Review `Headphones`, Done `Crown`. Anchor Board slots: Presentation `Speaker`, Demo `Radio`, Report `NotebookPen`, Documentation `Gem`.
- **"Chain" divider:** The header and the Anchor Board are separated from the board by a 1px gold line; this is the only decorative line in the UI.

## 5. Voice / microcopy

Street-crew voice: crew talk and swagger, never exaggerated phonetic spelling. **`src/copy.js` is the source of truth**: every UI string lives in its `COPY` object, and this table is just the highlights. Column labels stay as PRD §7 requires; emoji are decorative (`aria-hidden`) and always sit next to readable text.

| Where | Text |
|---|---|
| App name / tagline | The Block / "Every task got a corner." |
| "+" button | "+ New Hustle" |
| Modal titles | "Start a new hustle" (create) / "Switch it up" (edit) |
| Save / Cancel | "Lock it in" / "Nah, never mind" |
| Delete + confirm | "Scrap it" / "You sure? This one's gone for good." |
| Empty columns | To Do: "Nothing on deck. Suspicious." · In Progress: "Nobody grindin'. Who's slacking?" · Review: "Nothing to check. Y'all clean." · Done: "Ain't shipped nothin' yet. *Yet.*" |
| Tags | Feature: "New Heat" · Bug: "Beef" (tooltip "We got beef with this one.") |
| Due states | "Chillin'" (tomorrow or later) · "Clock's tickin'" (due today) · "You late, fam" (past due) · "Handled" (done) |
| Owner | Label "Who's got it" · dropdown "Pass it to…" · toast "Passed to {initials}. It's on them now." · strip "Who's Driving" |
| Context | Label "The Backstory" · tool "Who you rollin' with?" · hint "last touched 2h ago" |
| Copy Context | Button stays "Copy Context" (spec) · hover "Put your AI on game" · toast "Copied. Go put your AI on game. 📋" |
| Deliverables | "The Receipts" · "No receipts yet" / "Receipts in ✅" · placeholder "Drop the link…" |
| System | Moved to Done: "Another one. 🏆" · save error: "Somethin' broke. Not our fault. Probably." |

## 6. Logo / wordmark

- **Product name:** The Block (matches PRD §11). Tagline: "Every task got a corner."
- **Wordmark style:** "The Block" in UnifrakturMaguntia, 32 px, chain gold, with a small gold Lucide `Crown` icon in front of it; the tagline sits next to it in 12 px Inter, `text-muted`.

## 7. Out of scope (this hackathon)

To keep design tight, the following are explicitly not part of `design-done`:

- A dark mode toggle. Pick one mode and ship it: **The Block is dark only.**
- Multiple themes. One brand, applied consistently.
- Animations beyond a 200 ms fade on toast notifications and on the header Spotify player revealing over its cover (and blurring 200ms behind the switch-playlist box), plus the slow spinning gold record while music plays (still and gray when paused; respects reduced-motion). No gold shimmer, no bouncing chains.
- A custom icon set. Use [Lucide icons](https://lucide.dev) via Tailwind classes if you need any.
- Photos or illustrations beyond the one graffiti wall: the background is a single inverted graffiti image at ~6% opacity (`public/graffiti-bg.jpg`, `body::before` in `src/index.css`). It must stay a faint ghost behind the board, never compete with the cards.

---

*DESIGN.md version: hackathon-starter v1 · The Block edition*
