"use client";
import { useMemo, useState } from "react";
import { Mail, MoreHorizontal, Plus, Search, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Button, Dropdown, EmptyState, MenuItem, Progress, Tabs } from "@/components/ui";
import { InviteModal } from "@/components/modals";

export default function TeamPage() {
  const { state, dispatch, toast } = useStore();
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("All");
  const [invite, setInvite] = useState(false);

  const members = useMemo(()=>state.users.filter(u=>
    (role==="All" || (role==="Admins" ? u.role.includes("admin")||u.role==="Admin" : u.role===role)) &&
    (u.name+" "+u.title+" "+u.handle).toLowerCase().includes(query.toLowerCase())),
  [state.users, query, role]);

  const workload = (u)=>state.issues.filter(i=>i.assigneeId===u.id && i.status!=="Done");
  // Role changes patch the users array in the store:
  function changeRole(user, nextRole) {
    dispatch({ type:"hydrate", payload:{ users: state.users.map(u=>u.id===user.id?{...u,role:nextRole}:u), hydrated:true } });
    toast(`${user.name} is now ${nextRole}`);
  }

  return (
    <div className="animate-rise space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold tracking-tight">Team</h2>
        <p className="mt-1.5 text-muted">{state.users.length} people · {state.users.filter(u=>u.online).length} online now.</p></div>
        <Button onClick={()=>setInvite(true)}><Plus size={17}/> Invite teammate</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"/>
          <input className="input pl-10" value={query} onChange={e=>setQuery(e.target.value)}
            placeholder="Search people…" aria-label="Search people"/></label>
        <Tabs value={role} onChange={setRole} tabs={[
          {value:"All",label:"Everyone"},{value:"Admins",label:"Admins"},{value:"Member",label:"Members"}]}/>
      </div>

      {members.length===0
        ? <div className="card"><EmptyState title="No one matches"
            body="Try another name or role, or invite the person you are looking for."
            action={<Button onClick={()=>setInvite(true)}><Plus size={16}/> Invite teammate</Button>}/></div>
        : <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {members.map(u=>{ const open=workload(u); const points=open.reduce((s,i)=>s+i.points,0);
              const pct=Math.round(points/u.capacity*100); return (
              <article key={u.id} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-pop">
                <div className="flex items-start gap-4">
                  <Avatar user={u} size={54}/>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate font-display text-lg font-bold">{u.name}</h3>
                    <p className="truncate text-sm text-muted">{u.title} · {u.handle}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold">
                      {u.role.includes("dmin")
                        ? <span className="flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-brand"><ShieldCheck size={12}/>{u.role}</span>
                        : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{u.role}</span>}
                      <span className={u.online?"text-emerald-600":"text-muted"}>{u.online?"● Online":"○ Away"}</span>
                    </p>
                  </div>
                  <Dropdown label={<MoreHorizontal size={18}/>} buttonClass="p-2 min-h-10">
                    <MenuItem onClick={()=>toast(`Message draft to ${u.name} is ready in your mail app (demo)`)}>
                      <Mail size={15}/> Send message</MenuItem>
                    <MenuItem onClick={()=>changeRole(u, u.role.includes("dmin")?"Member":"Admin")}>
                      <ShieldCheck size={15}/> {u.role.includes("dmin")?"Make member":"Make admin"}</MenuItem>
                  </Dropdown>
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                  {[["Open",open.length],["Points",points],["Capacity",`${pct}%`]].map(([label,value])=>(
                    <div key={label} className="rounded-2xl bg-slate-50 py-3">
                      <p className="font-display text-lg font-bold">{value}</p>
                      <p className="text-xs font-semibold text-muted">{label}</p></div>))}
                </div>
                <div className="mt-4"><Progress value={Math.min(100,pct)}
                  color={pct>100?"#E11D48":pct>75?"#F59E0B":"#4F46E5"}/></div>
                <p className="mt-3 truncate text-sm text-muted">{u.email}</p>
              </article>); })}
          </div>}
      <InviteModal open={invite} onClose={()=>setInvite(false)}/>
    </div>
  );
}
