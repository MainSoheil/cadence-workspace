# Backend integration guide

Cadence is frontend-only today. This document is the contract for the
backend (Django/DRF, FastAPI, or anything REST-shaped) so integration is a
service-layer swap, not a rewrite.

## Where the boundary lives

- `lib/data.js` — seed entities shaped like API responses. Delete after
  integration; keep the shapes.
- `lib/services.js` — async methods with simulated latency. Replace each
  body with `fetch(\`${process.env.NEXT_PUBLIC_API_BASE_URL}/...\`)`.
- `lib/store.js` — client state. Mutations currently dispatch locally and
  persist to `localStorage`; after integration, call the service first and
  dispatch the server response (optimistic updates optional).

Set in `.env.local`:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
```

## Endpoint mapping

| Frontend call | Suggested endpoint | Notes |
|---|---|---|
| `authService.signIn` | `POST /auth/login` | `{email,password}` → `{user, token}` |
| `authService.register` | `POST /auth/register` | `{name,email,password}` → `{user, token}` |
| session restore | `GET /auth/me` | Replace localStorage session + client guard with cookie/JWT + middleware |
| `projectsService.list` | `GET /projects` | Array of project objects (below) |
| `projectsService.get` | `GET /projects/:id` | 404 → project not-found state already exists |
| create project (wizard) | `POST /projects` | `{name,key,description,due,memberIds,color}` |
| edit / archive project | `PATCH /projects/:id`, `POST /projects/:id/archive` | Archive is soft-delete |
| `issuesService.list` | `GET /issues?project=&status=&assignee=&q=` | Filters already modelled in UI |
| create / edit issue | `POST /issues`, `PATCH /issues/:id` | Board drag = `PATCH {status}` |
| bulk status | `POST /issues/bulk-status` | `{ids, status}` |
| add comment | `POST /issues/:id/comments` | `{body}` → comment object |
| `teamService.list` | `GET /team` | Users with role, capacity, presence |
| `teamService.invite` | `POST /team/invites` | `{email, role}` → pending invite |
| role change | `PATCH /team/:id` | `{role}` |
| `notificationsService.list` | `GET /notifications` | Grouped client-side by `group` |
| mark read / all | `PATCH /notifications/:id`, `POST /notifications/read-all` | |
| `analyticsService.summary` | `GET /analytics?range=4w\|6w\|10w` | Weekly `{week,done,created,cycle}` |
| settings profile/workspace | `PATCH /me`, `PATCH /workspace` | |
| sessions / revoke | `GET /auth/sessions`, `DELETE /auth/sessions/:id` | |
| plan change | `POST /billing/plan` | Real checkout replaces demo dialog |

## Entity shapes (from lib/data.js)

```jsonc
// Project
{ "id":"p1", "key":"CAD", "name":"Cadence Core", "description":"…",
  "status":"On track|At risk|Blocked", "color":"#4F46E5", "leadId":"u1",
  "memberIds":["u1","u2"], "progress":68, "due":"2027-02-14",
  "health":92, "budget":48000, "spent":31200 }

// Issue
{ "id":"i1", "code":"CAD-101", "title":"…", "type":"Feature|Bug|Design|Chore",
  "priority":"Urgent|High|Medium|Low",
  "status":"Backlog|In progress|In review|Done",
  "projectId":"p1", "assigneeId":"u1", "reporterId":"u2", "points":3,
  "due":"2027-01-05", "labels":["frontend"], "description":"…",
  "comments":[{ "id":"c1", "authorId":"u2", "body":"…", "at":"ISO-8601" }],
  "createdAt":"ISO-8601" }

// User
{ "id":"u1", "name":"Soheil", "handle":"@soheil.builds",
  "email":"soheil@cadence.dev", "role":"Workspace admin|Admin|Member",
  "title":"Full-stack developer", "color":"#4F46E5", "capacity":32,
  "online":true }
```

## Auth notes

Today: mock sign-in stores the user object in `localStorage`; `/app/*` is
guarded client-side in `components/shell.js`. For production, move to
httpOnly-cookie sessions (or JWT + refresh), add Next.js middleware for
route protection, and keep the demo-account button behind an env flag.

## Errors

Services throw `Error` with a user-facing message; forms render it inline
and toasts surface action failures. Backend errors should return
`{ "detail": "message" }` (DRF-style) and the service layer maps them to
the same thrown shape.
