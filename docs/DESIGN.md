# Cadence design system

Implemented from the Figma file:
https://www.figma.com/design/7rqWdWGewuqMTaSr4jXln7

## Identity

A calm, precise delivery tool. Dark ink sidebar against a light canvas,
indigo as the working colour, lime reserved for “alive” signals (active nav,
sprint progress, success). Status is always **label + colour**, never colour
alone.

## Tokens (app/globals.css, Tailwind v4 `@theme`)

| Token | Value | Use |
|---|---|---|
| `ink` | `#101828` | Primary text, dark buttons |
| `sidebar` | `#0C1222` | App sidebar, dark sections |
| `canvas` | `#F6F7F9` | App background |
| `muted` | `#667085` | Secondary text |
| `line` | `#E4E7EC` | Borders, dividers |
| `brand` | `#4F46E5` | Primary actions, links, focus |
| `lime-accent` | `#A6E22E` | Live signals, sprint progress |

Status colours: emerald (on track/done), amber (at risk/in review),
rose (blocked/urgent), sky (medium), slate (backlog/low) — defined once in
`lib/utils.js` (`statusTone`, `priorityTone`).

## Typography

Space Grotesk for display/headings, Inter for UI/body (`next/font/google`).
Scale: 12 meta · 14 body-small · 16 body · 18–20 card titles · 30 page
titles · 48–72 landing hero. Headings use tight tracking.

## Shape, spacing, elevation

Radius 10–18px (cards 18, controls 12, pills full). 8pt spacing scale.
Two shadows: `shadow-card` for resting surfaces, `shadow-pop` for dialogs,
menus and hover lift. Borders are 1px `line` — depth comes from shadow,
not heavy outlines.

## Components

Buttons (primary/dark/ghost/subtle/danger, min-height 44px), badges with
status dot, avatar + presence, progress bars, modals (bottom-sheet on
mobile), dropdown menus, tabs, toggles, form fields with inline errors,
empty states, skeletons, toasts, command palette. All in `components/ui.js`
and `components/shell.js`; feature dialogs in `components/modals.js`.

## States & interaction

Hover lifts cards 2px; focus-visible gets a 3px indigo ring; Esc closes
dialogs/palette; drag targets show a dashed indigo outline; toasts confirm
every mutation. `prefers-reduced-motion` disables animation.

## Responsive

- ≥1024px: 264px dark sidebar + topbar (search, New menu, notifications, user).
- 768–1023px: drawer navigation, 2-column grids, tables scroll internally.
- <768px: top bar + 5-item bottom nav, single column, board columns scroll
  horizontally inside their container, dialogs become bottom sheets.
- No page-level horizontal overflow at 390 / 820 / 1440px (verified in QA).
