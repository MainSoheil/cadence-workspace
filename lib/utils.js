export const cn = (...parts) => parts.filter(Boolean).join(" ");
export const initials = (name="") => name.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
export const fmtDate = (iso) => new Date(iso+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"});
export const money = (n) => "$"+n.toLocaleString("en-US");
export const uid = (p="id") => `${p}-${Math.random().toString(36).slice(2,9)}`;
export const statusTone = {
  "On track":"bg-emerald-50 text-emerald-700 ring-emerald-200",
  "At risk":"bg-amber-50 text-amber-700 ring-amber-200",
  "Blocked":"bg-rose-50 text-rose-700 ring-rose-200",
  "Backlog":"bg-slate-100 text-slate-700 ring-slate-200",
  "In progress":"bg-indigo-50 text-indigo-700 ring-indigo-200",
  "In review":"bg-amber-50 text-amber-700 ring-amber-200",
  "Done":"bg-emerald-50 text-emerald-700 ring-emerald-200",
};
export const priorityTone = {
  Urgent:"bg-rose-50 text-rose-700 ring-rose-200",
  High:"bg-amber-50 text-amber-700 ring-amber-200",
  Medium:"bg-sky-50 text-sky-700 ring-sky-200",
  Low:"bg-slate-100 text-slate-600 ring-slate-200",
};
