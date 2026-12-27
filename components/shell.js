"use client";
// App shell: dark sidebar, topbar, command palette, toasts, auth guard.
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, FolderKanban, KanbanSquare, CircleDot, BarChart3, Users,
  Bell, Settings, Search, Plus, Menu, X, LogOut, CheckCircle2, AlertCircle, Command } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Dropdown, MenuItem, Button } from "./ui";
import { IssueFormModal, ProjectWizardModal } from "./modals";
import { cn } from "@/lib/utils";

export const NAV = [
  { href:"/app", label:"Overview", icon:LayoutDashboard, exact:true },
  { href:"/app/projects", label:"Projects", icon:FolderKanban },
  { href:"/app/board", label:"Board", icon:KanbanSquare },
  { href:"/app/issues", label:"Issues", icon:CircleDot },
  { href:"/app/analytics", label:"Analytics", icon:BarChart3 },
  { href:"/app/team", label:"Team", icon:Users },
  { href:"/app/notifications", label:"Notifications", icon:Bell },
  { href:"/app/settings", label:"Settings", icon:Settings },
];

export function Logo({ dark=false }) {
  return <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-xl" aria-label="Cadence home">
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand font-display text-lg font-bold text-white">
      C<span className="text-lime-accent">.</span></span>
    <span className={cn("font-display text-xl font-bold tracking-tight", dark ? "text-white" : "text-ink")}>Cadence</span>
  </Link>;
}

function SidebarContent({ onNavigate }) {
  const pathname = usePathname();
  const { state, unread } = useStore();
  const active = (item)=> item.exact ? pathname===item.href : pathname.startsWith(item.href);
  return <div className="flex h-full flex-col">
    <div className="px-5 pt-6 pb-2"><Logo dark /></div>
    <p className="px-5 pt-2 pb-4 text-xs font-semibold tracking-widest text-slate-400 uppercase">Workspace · Product</p>
    <nav aria-label="Primary" className="flex-1 space-y-1 px-3">
      {NAV.map(item=>{ const Icon=item.icon; const on=active(item); return (
        <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={on?"page":undefined}
          className={cn("focus-ring flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition",
            on ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white")}>
          <Icon size={19} className={on?"text-lime-accent":""} />{item.label}
          {item.label==="Notifications" && unread>0 &&
            <span className="ml-auto rounded-full bg-lime-accent px-2 py-0.5 text-xs font-bold text-ink">{unread}</span>}
          {item.label==="Issues" &&
            <span className="ml-auto rounded-full bg-white/10 px-2 py-0.5 text-xs font-bold text-slate-200">
              {state.issues.filter(i=>i.status!=="Done").length}</span>}
        </Link>); })}
    </nav>
    <div className="m-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
      <p className="text-sm font-bold text-white">Sprint 25 · Day 6</p>
      <p className="mt-1 text-xs leading-5 text-slate-300">31 of 42 points delivered. Keep the rhythm.</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-[74%] rounded-full bg-lime-accent" /></div>
    </div>
  </div>;
}

function CommandPalette({ open, onClose }) {
  const { state } = useStore(); const router = useRouter();
  const [query, setQuery] = useState(""); const [index, setIndex] = useState(0);
  const inputRef = useRef(null);
  const results = useMemo(()=>{
    const q = query.trim().toLowerCase();
    const items = [
      ...state.projects.map(p=>({ kind:"Project", label:p.name, hint:p.key, href:`/app/projects/${p.id}` })),
      ...state.issues.map(i=>({ kind:"Issue", label:`${i.code} · ${i.title}`, hint:i.status, href:"/app/issues" })),
      ...state.users.map(u=>({ kind:"Person", label:u.name, hint:u.title, href:"/app/team" })),
      ...NAV.map(n=>({ kind:"Page", label:n.label, hint:"Go to", href:n.href })),
    ];
    return (q ? items.filter(i=>(i.label+" "+i.kind).toLowerCase().includes(q)) : items.slice(0,8)).slice(0,9);
  }, [query, state]);
  useEffect(()=>{ if (open) { setQuery(""); setIndex(0); setTimeout(()=>inputRef.current?.focus(),30); } }, [open]);
  if (!open) return null;
  const go=(item)=>{ onClose(); router.push(item.href); };
  return <div className="fixed inset-0 z-[60] bg-ink/55 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Command palette"
    onMouseDown={e=>{ if(e.target===e.currentTarget) onClose(); }}>
    <div className="animate-pop mx-auto mt-[10dvh] w-full max-w-xl overflow-hidden rounded-3xl bg-white shadow-pop">
      <div className="flex items-center gap-3 border-b border-line px-5">
        <Search size={19} className="text-muted" />
        <input ref={inputRef} value={query} onChange={e=>{setQuery(e.target.value);setIndex(0);}}
          onKeyDown={e=>{
            if (e.key==="Escape") onClose();
            if (e.key==="ArrowDown") { e.preventDefault(); setIndex(i=>Math.min(results.length-1,i+1)); }
            if (e.key==="ArrowUp") { e.preventDefault(); setIndex(i=>Math.max(0,i-1)); }
            if (e.key==="Enter" && results[index]) go(results[index]);
          }}
          placeholder="Search projects, issues, people…" aria-label="Command palette search"
          className="min-h-14 flex-1 bg-transparent text-[15px] outline-none" />
        <kbd className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-muted">ESC</kbd>
      </div>
      <ul className="max-h-[50dvh] overflow-y-auto p-2" role="listbox">
        {results.length===0 && <li className="px-4 py-8 text-center text-sm text-muted">No matches for “{query}”.</li>}
        {results.map((r,i)=>(
          <li key={r.kind+r.label}>
            <button onMouseEnter={()=>setIndex(i)} onClick={()=>go(r)} role="option" aria-selected={i===index}
              className={cn("flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left", i===index && "bg-indigo-50")}>
              <span className="w-16 shrink-0 text-xs font-bold tracking-wide text-brand uppercase">{r.kind}</span>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{r.label}</span>
              <span className="text-xs text-muted">{r.hint}</span>
            </button></li>))}
      </ul>
      <p className="border-t border-line px-5 py-3 text-xs text-muted">↑↓ navigate · Enter open · Esc close</p>
    </div></div>;
}

export function Toasts() {
  const { state, dispatch } = useStore();
  return <div className="pointer-events-none fixed right-4 bottom-4 z-[70] flex w-[min(92vw,360px)] flex-col gap-2" aria-live="polite">
    {state.toasts.map(t=>(
      <button key={t.id} onClick={()=>dispatch({type:"dismissToast",id:t.id})}
        className="animate-pop pointer-events-auto flex items-start gap-3 rounded-2xl bg-ink px-4 py-3.5 text-left text-sm font-medium text-white shadow-pop">
        {t.tone==="error" ? <AlertCircle size={18} className="mt-0.5 shrink-0 text-rose-300"/>
          : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-lime-accent"/>}
        <span>{t.message}</span></button>))}
  </div>;
}

export function AppShell({ children }) {
  const { state, dispatch, unread, toast } = useStore();
  const router = useRouter(); const pathname = usePathname();
  const [mobileNav, setMobileNav] = useState(false);
  const [palette, setPalette] = useState(false);
  const [newIssue, setNewIssue] = useState(false);
  const [newProject, setNewProject] = useState(false);

  // Mock auth guard — replace with middleware/session check when backend exists.
  useEffect(()=>{
    if (state.hydrated && !state.session) router.replace("/login");
  }, [state.hydrated, state.session, router]);

  useEffect(()=>{
    const onKey=(e)=>{
      if ((e.metaKey||e.ctrlKey) && e.key.toLowerCase()==="k") { e.preventDefault(); setPalette(true); }
    };
    document.addEventListener("keydown", onKey);
    return ()=>document.removeEventListener("keydown", onKey);
  }, []);

  if (!state.hydrated || !state.session) {
    return <div className="flex min-h-dvh items-center justify-center" aria-label="Loading workspace">
      <div className="space-y-3 text-center"><div className="skeleton mx-auto h-12 w-12 rounded-2xl" />
      <p className="text-sm text-muted">Loading your workspace…</p></div></div>;
  }
  const title = NAV.find(n=> n.exact ? pathname===n.href : pathname.startsWith(n.href))?.label || "Workspace";

  return <div className="min-h-dvh lg:grid lg:grid-cols-[264px_1fr]">
    <aside className="sticky top-0 hidden h-dvh bg-sidebar lg:block"><SidebarContent /></aside>
    {mobileNav && <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-ink/55" onClick={()=>setMobileNav(false)} />
      <aside className="animate-pop absolute inset-y-0 left-0 w-[280px] bg-sidebar shadow-pop">
        <button aria-label="Close navigation" onClick={()=>setMobileNav(false)}
          className="absolute top-5 right-4 rounded-lg p-2 text-slate-300 hover:bg-white/10"><X size={20}/></button>
        <SidebarContent onNavigate={()=>setMobileNav(false)} />
      </aside></div>}

    <div className="min-w-0">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex min-h-16 max-w-[1400px] items-center gap-2 px-4 sm:gap-3 sm:px-6">
          <button className="focus-ring rounded-xl p-2.5 hover:bg-white lg:hidden" aria-label="Open navigation"
            onClick={()=>setMobileNav(true)}><Menu size={21}/></button>
          <h1 className="font-display text-lg font-bold sm:text-xl">{title}</h1>
          <button onClick={()=>setPalette(true)}
            className="focus-ring ml-auto hidden min-h-11 w-64 items-center gap-2.5 rounded-xl bg-white px-3.5 text-sm text-muted ring-1 ring-line hover:ring-indigo-200 md:flex">
            <Search size={17}/> Search or jump to…
            <kbd className="ml-auto flex items-center gap-0.5 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold"><Command size={11}/>K</kbd>
          </button>
          <button onClick={()=>setPalette(true)} aria-label="Search" className="focus-ring ml-auto rounded-xl p-2.5 hover:bg-white md:hidden"><Search size={20}/></button>
          <Dropdown label={<span className="flex items-center gap-1.5"><Plus size={17}/> <span className="hidden sm:inline">New</span></span>}
            buttonClass="bg-brand text-white hover:bg-brand-dark">
            <MenuItem onClick={()=>setNewIssue(true)}><CircleDot size={16}/> New issue</MenuItem>
            <MenuItem onClick={()=>setNewProject(true)}><FolderKanban size={16}/> New project</MenuItem>
          </Dropdown>
          <Link href="/app/notifications" aria-label={`Notifications, ${unread} unread`}
            className="focus-ring relative rounded-xl p-2.5 hover:bg-white">
            <Bell size={20}/>
            {unread>0 && <span className="absolute top-1 right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1 text-[11px] font-bold text-white">{unread}</span>}
          </Link>
          <Dropdown label={<span className="flex items-center gap-2.5"><Avatar user={state.session} size={34}/>
            <span className="hidden text-left xl:block"><span className="block text-sm leading-4 font-bold">{state.session.name}</span>
            <span className="block text-xs font-medium text-muted">{state.session.handle}</span></span></span>}
            buttonClass="hover:bg-white px-1.5 sm:px-2 [&>svg]:hidden sm:[&>svg]:block">
            <MenuItem onClick={()=>router.push("/app/settings") }><Settings size={16}/> Account settings</MenuItem>
            <MenuItem onClick={()=>router.push("/app/team")}><Users size={16}/> Your team</MenuItem>
            <MenuItem danger onClick={()=>{ dispatch({type:"signOut"}); toast("Signed out. See you soon."); router.push("/"); }}>
              <LogOut size={16}/> Sign out</MenuItem>
          </Dropdown>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 pb-24 sm:px-6 lg:pb-10">{children}</main>
    </div>

    <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur lg:hidden">
      <div className="grid grid-cols-5">
        {NAV.slice(0,5).map(item=>{ const Icon=item.icon;
          const on=item.exact?pathname===item.href:pathname.startsWith(item.href); return (
          <Link key={item.href} href={item.href} aria-current={on?"page":undefined}
            className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold",
              on?"text-brand":"text-muted")}>
            <Icon size={21}/>{item.label}</Link>); })}
      </div>
    </nav>

    <CommandPalette open={palette} onClose={()=>setPalette(false)} />
    <IssueFormModal open={newIssue} onClose={()=>setNewIssue(false)} />
    <ProjectWizardModal open={newProject} onClose={()=>setNewProject(false)} />
    <Toasts />
  </div>;
}
