// ─────────────────────────────────────────────────────────────────────────────
// Mock seed data — THE future API boundary.
// Shapes mirror plausible REST responses (ids, foreign keys, ISO dates).
// When the backend exists, lib/services.js fetches these shapes from
// NEXT_PUBLIC_API_BASE_URL and this file can be deleted.
// ─────────────────────────────────────────────────────────────────────────────

export const users = [
  { id: "u1", name: "Soheil", handle: "@soheil.builds", email: "soheil@cadence.dev", role: "Workspace admin", title: "Full-stack developer", color: "#4F46E5", capacity: 32, online: true },
  { id: "u2", name: "Maya Chen", handle: "@maya.makes", email: "maya@cadence.dev", role: "Member", title: "Product designer", color: "#E11D63", capacity: 28, online: true },
  { id: "u3", name: "Arman Rahimi", handle: "@arman.design", email: "arman@cadence.dev", role: "Member", title: "Frontend engineer", color: "#0E9F8A", capacity: 36, online: true },
  { id: "u4", name: "Lena Park", handle: "@lena.ships", email: "lena@cadence.dev", role: "Member", title: "Backend engineer", color: "#F59E0B", capacity: 30, online: false },
  { id: "u5", name: "Kian Ahmadi", handle: "@kian.codes", email: "kian@cadence.dev", role: "Member", title: "Mobile engineer", color: "#0284C7", capacity: 34, online: true },
  { id: "u6", name: "Nora Smith", handle: "@nora.qa", email: "nora@cadence.dev", role: "Member", title: "QA engineer", color: "#7C3AED", capacity: 26, online: false },
  { id: "u7", name: "Dara Mohammadi", handle: "@dara.data", email: "dara@cadence.dev", role: "Member", title: "Data engineer", color: "#DB2777", capacity: 30, online: true },
  { id: "u8", name: "Omid Karimi", handle: "@omid.ops", email: "omid@cadence.dev", role: "Admin", title: "DevOps engineer", color: "#475569", capacity: 24, online: false },
  { id: "u9", name: "Sara Nazeri", handle: "@sara.pm", email: "sara@cadence.dev", role: "Admin", title: "Product manager", color: "#65A30D", capacity: 20, online: true },
  { id: "u10", name: "Roya Tehrani", handle: "@roya.ml", email: "roya@cadence.dev", role: "Member", title: "ML engineer", color: "#9333EA", capacity: 28, online: false },
];

export const projects = [
  { id: "p1", key: "CAD", name: "Cadence Core", description: "The workspace itself — boards, issues and realtime collaboration.", status: "On track", color: "#4F46E5", leadId: "u1", memberIds: ["u1","u2","u3","u4","u9"], progress: 68, due: "2027-02-14", health: 92, budget: 48000, spent: 31200 },
  { id: "p2", key: "LUX", name: "LuxKo Marketplace", description: "Persian RTL car-showcase marketplace for dealerships and showrooms.", status: "On track", color: "#F59E0B", leadId: "u1", memberIds: ["u1","u3","u6"], progress: 54, due: "2027-03-01", health: 88, budget: 36000, spent: 19800 },
  { id: "p3", key: "MOB", name: "Mobile Companion", description: "iOS/Android companion with offline boards and push digests.", status: "At risk", color: "#0284C7", leadId: "u5", memberIds: ["u5","u2","u6"], progress: 37, due: "2027-02-28", health: 64, budget: 52000, spent: 27400 },
  { id: "p4", key: "API", name: "Public API & Webhooks", description: "REST API, API keys, rate limits and webhook delivery for integrators.", status: "On track", color: "#0E9F8A", leadId: "u4", memberIds: ["u4","u1","u8"], progress: 71, due: "2027-01-30", health: 95, budget: 28000, spent: 20100 },
  { id: "p5", key: "AI", name: "Smart Triage", description: "ML-assisted issue labelling, duplicate detection and priority hints.", status: "On track", color: "#9333EA", leadId: "u10", memberIds: ["u10","u7","u9"], progress: 45, due: "2027-04-10", health: 81, budget: 44000, spent: 17300 },
  { id: "p6", key: "DSN", name: "Design System 2.0", description: "Tokens, components and accessibility audit across web and mobile.", status: "On track", color: "#E11D63", leadId: "u2", memberIds: ["u2","u3"], progress: 82, due: "2027-01-22", health: 97, budget: 18000, spent: 14900 },
  { id: "p7", key: "INF", name: "Infra Migration", description: "Move workers to the new region; zero-downtime cutover plan.", status: "Blocked", color: "#475569", leadId: "u8", memberIds: ["u8","u4"], progress: 29, due: "2027-02-05", health: 48, budget: 22000, spent: 9100 },
  { id: "p8", key: "GRO", name: "Growth Experiments", description: "Onboarding funnel tests, activation emails and pricing page trials.", status: "On track", color: "#65A30D", leadId: "u9", memberIds: ["u9","u7","u2"], progress: 60, due: "2027-03-18", health: 86, budget: 16000, spent: 9400 },
];

const issueTitles = [
  ["Drag-and-drop ordering breaks on touch devices","Bug","Urgent"],
  ["Add keyboard shortcut to create issue","Feature","Medium"],
  ["Board columns need WIP limit warnings","Feature","High"],
  ["Search returns stale results after rename","Bug","High"],
  ["Design empty state for new workspaces","Design","Medium"],
  ["API rate-limit headers missing on 429","Bug","High"],
  ["Bulk edit assignees from issue table","Feature","Medium"],
  ["Sprint burndown chart data audit","Chore","Low"],
  ["RTL layout audit for marketplace pages","Design","High"],
  ["Push digest sends duplicate notifications","Bug","Urgent"],
  ["Offline queue conflicts on reconnect","Bug","High"],
  ["Add saved filters to issues view","Feature","Medium"],
  ["Webhook retry backoff too aggressive","Chore","Medium"],
  ["Duplicate detection false positives","Bug","Medium"],
  ["Token naming: colour vs color cleanup","Chore","Low"],
  ["Zero-downtime migration runbook review","Chore","High"],
  ["Pricing page A/B test instrumentation","Feature","Medium"],
  ["Comment mentions should notify watchers","Feature","High"],
  ["Avatar upload crops incorrectly","Bug","Low"],
  ["Cycle-time report excludes weekends","Bug","Medium"],
  ["Add project templates for new teams","Feature","High"],
  ["Accessibility: focus trap in modals","Design","High"],
  ["Slow query on activity feed endpoint","Bug","Urgent"],
  ["Mobile board horizontal scroll jank","Bug","Medium"],
  ["Import issues from CSV","Feature","Medium"],
  ["Audit log export for admins","Feature","Low"],
  ["Dark mode contrast on status badges","Design","Medium"],
  ["Flaky e2e test on checkout flow","Chore","Medium"],
  ["Add goal progress rollups","Feature","High"],
  ["Email invite links expire too fast","Bug","High"],
  ["Capacity planning view for leads","Feature","Medium"],
  ["Reduce bundle size of analytics route","Chore","Medium"],
  ["Onboarding checklist copy review","Design","Low"],
  ["SSO SAML metadata validation","Feature","High"],
  ["Timezone handling in due-date picker","Bug","High"],
  ["Add reactions to comments","Feature","Low"],
  ["Database index for issue search","Chore","High"],
  ["Guest permissions for client reviews","Feature","Medium"],
  ["Notification preferences per project","Feature","Medium"],
  ["Release notes generator from changelog","Chore","Low"],
  ["Fix pagination jump on filter change","Bug","Medium"],
  ["Add public roadmap page","Feature","Medium"],
];
const statuses = ["Backlog","In progress","In review","Done"];
export const issues = issueTitles.map(([title,type,priority],i)=>({
  id: `i${i+1}`,
  code: `${projects[i%projects.length].key}-${101+i}`,
  title, type, priority,
  status: statuses[(i*7)%4],
  projectId: projects[i%projects.length].id,
  assigneeId: users[(i*3)%users.length].id,
  reporterId: users[(i*5+1)%users.length].id,
  points: [1,2,3,5,8][i%5],
  due: `2027-0${1+(i%3)}-${String(5+(i%24)).padStart(2,"0")}`,
  labels: [["frontend"],["backend"],["ux"],["infra"],["mobile"],["data"]][i%6],
  comments: i%4===0 ? [{id:`c${i}`,authorId:users[(i+2)%users.length].id,body:"Looking into this now — will update with findings shortly.",at:"2026-12-26T10:00:00Z"}] : [],
  description: "Context, acceptance criteria and discussion live here. This mock description mirrors the shape the real API will return, including markdown-ready text and linked resources.",
  createdAt: `2026-12-${String(1+(i%25)).padStart(2,"0")}T09:00:00Z`,
}));

export const goals = [
  { id:"g1", name:"Ship Cadence 1.0", progress:68, ownerId:"u9", due:"2027-02-14" },
  { id:"g2", name:"Reduce median cycle time below 3 days", progress:54, ownerId:"u1", due:"2027-03-01" },
  { id:"g3", name:"Reach 95% accessibility audit score", progress:82, ownerId:"u2", due:"2027-01-22" },
  { id:"g4", name:"Launch public API beta", progress:71, ownerId:"u4", due:"2027-01-30" },
];

export const notifications = [
  { id:"n1", kind:"mention", title:"Maya mentioned you", body:"“@soheil.builds can you review the board empty states?”", at:"12 min ago", read:false, group:"Today" },
  { id:"n2", kind:"assigned", title:"Issue assigned to you", body:"CAD-101 · Drag-and-drop ordering breaks on touch devices", at:"44 min ago", read:false, group:"Today" },
  { id:"n3", kind:"status", title:"Project at risk", body:"Mobile Companion health dropped to 64 — two blockers need owners.", at:"2 h ago", read:false, group:"Today" },
  { id:"n4", kind:"comment", title:"New comment on API-104", body:"Lena: “Rate-limit headers are in the staging build now.”", at:"5 h ago", read:true, group:"Today" },
  { id:"n5", kind:"invite", title:"Sara invited you to a review", body:"Q1 roadmap review · tomorrow 10:00", at:"Yesterday", read:true, group:"This week" },
  { id:"n6", kind:"status", title:"Sprint 24 completed", body:"31 of 36 points delivered · 86% completion", at:"2 days ago", read:true, group:"This week" },
  { id:"n7", kind:"mention", title:"Omid mentioned you", body:"“Migration window confirmed for Sunday night.”", at:"3 days ago", read:true, group:"This week" },
];

export const activity = [
  { id:"a1", userId:"u2", text:"moved CAD-113 to In review", at:"9 min ago" },
  { id:"a2", userId:"u4", text:"closed API-106 · rate-limit headers", at:"38 min ago" },
  { id:"a3", userId:"u9", text:"created goal “Ship Cadence 1.0”", at:"1 h ago" },
  { id:"a4", userId:"u5", text:"commented on MOB-110 offline queue", at:"2 h ago" },
  { id:"a5", userId:"u1", text:"merged board drag-and-drop improvements", at:"3 h ago" },
  { id:"a6", userId:"u7", text:"published weekly throughput report", at:"Yesterday" },
];

export const throughput = [
  { week:"W44", done:18, created:22, cycle:4.6 }, { week:"W45", done:21, created:19, cycle:4.2 },
  { week:"W46", done:19, created:24, cycle:4.8 }, { week:"W47", done:26, created:23, cycle:3.9 },
  { week:"W48", done:24, created:21, cycle:3.7 }, { week:"W49", done:29, created:26, cycle:3.4 },
  { week:"W50", done:27, created:25, cycle:3.5 }, { week:"W51", done:32, created:28, cycle:3.1 },
  { week:"W52", done:30, created:24, cycle:3.0 }, { week:"W01", done:34, created:29, cycle:2.8 },
];

export const milestones = [
  { id:"m1", projectId:"p1", name:"Board v2", progress:80, due:"2027-01-18" },
  { id:"m2", projectId:"p1", name:"Realtime presence", progress:45, due:"2027-02-02" },
  { id:"m3", projectId:"p1", name:"1.0 launch", progress:20, due:"2027-02-14" },
];
