"use client";
import { useMemo, useState } from "react";
import { AtSign, BellRing, CalendarClock, CheckCheck, MessageSquare, TriangleAlert, UserPlus } from "lucide-react";
import { useStore } from "@/lib/store";
import { Button, EmptyState, Tabs } from "@/components/ui";
import { cn } from "@/lib/utils";

const ICONS = { mention:AtSign, assigned:UserPlus, status:TriangleAlert,
  comment:MessageSquare, invite:CalendarClock };
const TONES = { mention:"bg-indigo-50 text-brand", assigned:"bg-sky-50 text-sky-600",
  status:"bg-amber-50 text-amber-600", comment:"bg-emerald-50 text-emerald-600",
  invite:"bg-lime-100 text-lime-700" };

export default function NotificationsPage() {
  const { state, dispatch, toast, unread } = useStore();
  const [filter, setFilter] = useState("all");
  const list = useMemo(()=>state.notifications.filter(n=>
    filter==="all" || (filter==="unread" ? !n.read : n.kind===filter)),
  [state.notifications, filter]);
  const groups = ["Today","This week"].map(g=>({ name:g, items:list.filter(n=>n.group===g) }))
    .filter(g=>g.items.length);

  return (
    <div className="animate-rise mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold tracking-tight">Notifications</h2>
        <p className="mt-1.5 text-muted">{unread>0 ? `${unread} unread — signal, not noise.` : "All caught up. Enjoy the quiet."}</p></div>
        <Button variant="ghost" disabled={unread===0}
          onClick={()=>{ dispatch({type:"markAllNotifications"}); toast("All notifications marked read"); }}>
          <CheckCheck size={16}/> Mark all read</Button>
      </div>

      <Tabs value={filter} onChange={setFilter} tabs={[
        {value:"all",label:"All"},{value:"unread",label:`Unread (${unread})`},
        {value:"mention",label:"Mentions"},{value:"assigned",label:"Assigned"},{value:"status",label:"Alerts"}]}/>

      {groups.length===0
        ? <div className="card"><EmptyState title="Nothing here"
            body="No notifications match this filter. New mentions and assignments will land here."/></div>
        : groups.map(group=>(
          <section key={group.name} aria-label={group.name}>
            <h3 className="mb-3 text-xs font-bold tracking-widest text-muted uppercase">{group.name}</h3>
            <ul className="card divide-y divide-line overflow-hidden">
              {group.items.map(n=>{ const Icon=ICONS[n.kind]||BellRing; return (
                <li key={n.id}>
                  <button onClick={()=>{ if(!n.read) dispatch({type:"markNotification",id:n.id}); }}
                    aria-label={`${n.title}. ${n.read?"Read":"Unread — activate to mark read"}`}
                    className={cn("focus-ring flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-indigo-50/40",
                      !n.read && "bg-indigo-50/50")}>
                    <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl", TONES[n.kind])}>
                      <Icon size={20}/></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-semibold">{n.title}
                        {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-brand" aria-hidden="true"/>}</span>
                      <span className="mt-0.5 block text-sm leading-5 text-muted">{n.body}</span>
                    </span>
                    <span className="shrink-0 text-xs font-medium whitespace-nowrap text-muted">{n.at}</span>
                  </button></li>); })}
            </ul>
          </section>))}
    </div>
  );
}
