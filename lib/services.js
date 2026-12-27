// ─────────────────────────────────────────────────────────────────────────────
// Mock service layer. Every method mirrors a future REST call:
//   authService.signIn        → POST   /api/auth/login
//   projectsService.list      → GET    /api/projects
//   projectsService.create    → POST   /api/projects
//   issuesService.list        → GET    /api/issues?status=&assignee=
//   issuesService.update      → PATCH  /api/issues/:id
//   teamService.invite        → POST   /api/team/invites
//   analyticsService.summary  → GET    /api/analytics?range=
// Swap the bodies for fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/...`)
// and the UI keeps working — shapes are the contract. See
// docs/BACKEND-INTEGRATION.md for the full mapping table.
// ─────────────────────────────────────────────────────────────────────────────
import { users, projects, issues, notifications, throughput } from "./data";

const latency = (ms=350) => new Promise(r=>setTimeout(r,ms));
const clone = (v) => JSON.parse(JSON.stringify(v));

export const authService = {
  async signIn({ email, password }) {
    await latency(500);
    if (!email.includes("@")) throw new Error("Enter a valid email address.");
    if (password.length < 6) throw new Error("Password must be at least 6 characters.");
    const user = users.find(u=>u.email===email.toLowerCase()) || users[0];
    return { user: clone(user), token: "mock-session-token" };
  },
  async register({ name, email, password }) {
    await latency(600);
    if (name.trim().length < 2) throw new Error("Please enter your name.");
    if (!email.includes("@")) throw new Error("Enter a valid email address.");
    if (password.length < 8) throw new Error("Password must be at least 8 characters.");
    return { user: { ...clone(users[0]), name, email }, token: "mock-session-token" };
  },
};

export const projectsService = {
  async list() { await latency(300); return clone(projects); },
  async get(id) { await latency(200); return clone(projects.find(p=>p.id===id) || null); },
};

export const issuesService = {
  async list() { await latency(300); return clone(issues); },
};

export const teamService = {
  async list() { await latency(250); return clone(users); },
  async invite(email) {
    await latency(450);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Enter a valid email address.");
    return { invited: email, status: "pending" };
  },
};

export const notificationsService = {
  async list() { await latency(200); return clone(notifications); },
};

export const analyticsService = {
  async summary(range="10w") {
    await latency(400);
    const weeks = range==="4w" ? 4 : range==="6w" ? 6 : 10;
    return clone(throughput.slice(-weeks));
  },
};
