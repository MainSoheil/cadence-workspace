# Cadence — product delivery workspace

Cadence keeps software teams in rhythm: projects, boards, issues, goals,
analytics and team capacity in one calm workspace. It is a complete
**frontend-only** Next.js application — realistic mock data behind a service
layer that is shaped like the future REST API, so a backend can be wired in
without rewriting the UI.

🎨 **Figma design:** https://www.figma.com/design/7rqWdWGewuqMTaSr4jXln7
(design system, overview, board, analytics, mobile)

🚀 **Live demo:** <!-- LIVE_URL --> _deployment link added after publish_

> Demo login: open `/login` and choose **“Explore the demo as Soheil”** —
> no credentials needed. Any email with a 6+ character password also works.

## Screenshots

| Landing | Overview |
|---|---|
| ![Cadence landing](docs/screenshots/landing-desktop.svg) | ![Cadence overview](docs/screenshots/overview-desktop.svg) |

| Board | Analytics |
|---|---|
| ![Cadence board](docs/screenshots/board-desktop.svg) | ![Cadence analytics](docs/screenshots/analytics-desktop.svg) |

| Tablet | Mobile |
|---|---|
| ![Cadence tablet](docs/screenshots/overview-tablet.svg) | ![Cadence mobile](docs/screenshots/overview-mobile.svg) |

## Features by page

- **Landing (`/`)** — hero with a JSX product preview, feature grid, workflow,
  pricing with monthly/yearly toggle, FAQ accordion, CTA and footer.
- **Auth (`/login`, `/register`)** — validated forms, show/hide password,
  one-click demo account, mock session persisted in `localStorage`.
- **Overview (`/app`)** — KPI cards, throughput chart, checkable focus list,
  projects table, goals with progress, activity feed.
- **Projects (`/app/projects`)** — search, status filters, sorting, grid/list
  toggle, and a 3-step create-project wizard with validation.
- **Project detail (`/app/projects/[id]`)** — health/progress/budget stats,
  milestones, issue list, team, activity, edit + archive flows, not-found state.
- **Board (`/app/board`)** — four-column kanban with HTML5 drag-and-drop
  (persisted), board filtering, add-issue per column, issue detail dialog
  with editable status/priority/assignee and comments.
- **Issues (`/app/issues`)** — searchable/filterable/sortable table,
  pagination, bulk selection with bulk status change, create/edit dialogs,
  row action menus.
- **Analytics (`/app/analytics`)** — Recharts area/line/donut/bar charts,
  date-range selector that changes the data, team capacity bars, and a real
  CSV export download.
- **Team (`/app/team`)** — member cards with workload/capacity, role filter,
  invite dialog with validation, role changes.
- **Notifications (`/app/notifications`)** — grouped feed, unread state,
  filter tabs, mark-all-read.
- **Settings (`/app/settings`)** — profile (validated), workspace, notification
  toggles, security sessions with revoke, plan & billing with change-plan dialog.
- **Global** — Cmd/Ctrl+K command palette with keyboard navigation, toasts,
  loading skeletons, empty states, custom 404, auth guard on `/app/*`,
  responsive sidebar → mobile drawer + bottom nav, accessibility basics
  (labels, aria states, focus rings, Esc-to-close, reduced motion).

Every mutation (drag-and-drop, creates, edits, comments, invites, settings)
persists to `localStorage`, so the demo survives reloads.

## Tech stack

- **Next.js 16** (App Router) + **React 19**, JavaScript (no TypeScript)
- **Tailwind CSS v4** (`@tailwindcss/postcss`) with design tokens in
  `app/globals.css`; Space Grotesk + Inter via `next/font`
- **Lucide React** icons, **Recharts** charts
- No backend, database or auth server — see the integration notes below

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

Environment variables are optional today; copy `.env.example` to `.env.local`
when wiring the backend:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

## Project structure

```
app/                  Routes (App Router)
  page.js             Landing (Server Component)
  login/ register/    Auth screens
  app/                Workspace: overview, projects, board, issues,
                      analytics, team, notifications, settings
components/
  ui.js               Button, Badge, Modal, Dropdown, Tabs, Toggle, …
  shell.js            Sidebar, topbar, command palette, toasts, auth guard
  modals.js           Issue form/detail, project wizard, invite, confirm
  charts.js           Recharts wrappers
  landing.js auth.js  Pricing/FAQ and auth screen
lib/
  data.js             Mock seed data — the future API boundary
  services.js         Mock async service layer (REST-shaped)
  store.js            Context + reducer + localStorage persistence
  utils.js            Formatting, tones, helpers
docs/                 DESIGN.md, BACKEND-INTEGRATION.md, screenshots
```

Server Components are used for the landing page and layout shells; Client
Components only where interaction requires it.

## Mock data vs. backend

- `lib/data.js` holds seed entities shaped like API responses (8 projects,
  42 issues, 10 users, goals, notifications, activity, metrics).
- `lib/services.js` exposes async methods (`authService`, `projectsService`,
  `issuesService`, `teamService`, `notificationsService`,
  `analyticsService`) with simulated latency and validation errors.
- `lib/store.js` keeps client state and persists mutations locally.

To integrate a real backend, replace service bodies with `fetch()` calls to
`NEXT_PUBLIC_API_BASE_URL` returning the same shapes, then move mutations in
the store to those calls. The full endpoint mapping, payload shapes and
auth notes live in [docs/BACKEND-INTEGRATION.md](docs/BACKEND-INTEGRATION.md).

## Known limitations

- Frontend demo only: mock auth (client-side guard), no real uploads,
  payments, email invites or realtime updates.
- Drag-and-drop uses native HTML5 DnD (desktop-first); touch uses the issue
  dialog’s status selector instead.
- Data resets if `localStorage` is cleared; there is no multi-user sync.
- Screenshots are SVG files with embedded JPEGs so the repository can be
  published through a text-only pipeline.

## Roadmap

Realtime presence and comments, saved views, project templates, CSV import,
public roadmap pages, and PWA install — once the backend exists.

## License

MIT
