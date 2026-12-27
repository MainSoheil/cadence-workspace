"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List, Plus, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { AvatarStack, Button, EmptyState, Progress, StatusBadge, Tabs } from "@/components/ui";
import { ProjectWizardModal } from "@/components/modals";
import { fmtDate, cn } from "@/lib/utils";

export default function ProjectsPage() {
  const { state, userById } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("due");
  const [view, setView] = useState("grid");
  const [create, setCreate] = useState(false);

  const projects = useMemo(()=>{
    let list = state.projects.filter(p=>
      (status==="All" || p.status===status) &&
      (p.name+" "+p.key+" "+p.description).toLowerCase().includes(query.toLowerCase()));
    list = [...list].sort((a,b)=> sort==="name" ? a.name.localeCompare(b.name)
      : sort==="progress" ? b.progress-a.progress : a.due.localeCompare(b.due));
    return list;
  }, [state.projects, query, status, sort]);

  return (
    <div className="animate-rise space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold tracking-tight">Projects</h2>
        <p className="mt-1.5 text-muted">{state.projects.length} active initiatives across the workspace.</p></div>
        <Button onClick={()=>setCreate(true)}><Plus size={17}/> New project</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"/>
          <input className="input pl-10" value={query} onChange={e=>setQuery(e.target.value)}
            placeholder="Search projects…" aria-label="Search projects"/></label>
        <Tabs value={status} onChange={setStatus} tabs={[
          {value:"All",label:"All"},{value:"On track",label:"On track"},
          {value:"At risk",label:"At risk"},{value:"Blocked",label:"Blocked"}]}/>
        <label className="flex items-center gap-2 text-sm font-semibold text-muted">Sort
          <select className="input w-auto py-2.5" value={sort} onChange={e=>setSort(e.target.value)} aria-label="Sort projects">
            <option value="due">Due date</option><option value="name">Name</option><option value="progress">Progress</option>
          </select></label>
        <div className="ml-auto flex rounded-xl bg-slate-100 p-1" role="group" aria-label="View mode">
          {[["grid",LayoutGrid,"Grid view"],["list",List,"List view"]].map(([v,Icon,label])=>(
            <button key={v} aria-label={label} aria-pressed={view===v} onClick={()=>setView(v)}
              className={cn("focus-ring rounded-lg p-2.5", view===v?"bg-white shadow-sm":"text-muted")}><Icon size={18}/></button>))}
        </div>
      </div>

      {projects.length===0 ? (
        <div className="card"><EmptyState title="No projects match"
          body="Try a different search, or create the project your team is missing."
          action={<Button onClick={()=>setCreate(true)}><Plus size={16}/> New project</Button>}/></div>
      ) : view==="grid" ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map(p=>(
            <article key={p.id} className="card group p-6 transition hover:-translate-y-0.5 hover:shadow-pop">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl font-display text-sm font-bold text-white" style={{background:p.color}}>{p.key}</span>
                <StatusBadge status={p.status}/>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold">
                <Link href={`/app/projects/${p.id}`} className="hover:text-brand">{p.name}</Link></h3>
              <p className="mt-1.5 line-clamp-2 min-h-10 text-sm leading-5 text-muted">{p.description}</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex-1"><Progress value={p.progress} color={p.color}/></div>
                <span className="text-sm font-bold">{p.progress}%</span></div>
              <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-sm">
                <AvatarStack users={p.memberIds.map(userById).filter(Boolean)}/>
                <span className="text-muted">Due <span className="font-semibold text-ink">{fmtDate(p.due)}</span></span>
              </div>
            </article>))}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead><tr className="border-b border-line bg-slate-50 text-xs tracking-wide text-muted uppercase">
              <th className="px-6 py-3.5 font-bold">Project</th><th className="px-4 py-3.5 font-bold">Status</th>
              <th className="px-4 py-3.5 font-bold">Health</th><th className="px-4 py-3.5 font-bold">Progress</th>
              <th className="px-4 py-3.5 font-bold">Lead</th><th className="px-6 py-3.5 font-bold">Due</th></tr></thead>
            <tbody className="divide-y divide-line">{projects.map(p=>(
              <tr key={p.id} className="hover:bg-indigo-50/30">
                <td className="px-6 py-4"><Link href={`/app/projects/${p.id}`} className="flex items-center gap-3 font-semibold hover:text-brand">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white" style={{background:p.color}}>{p.key}</span>{p.name}</Link></td>
                <td className="px-4 py-4"><StatusBadge status={p.status}/></td>
                <td className="px-4 py-4 font-semibold">{p.health}/100</td>
                <td className="w-44 px-4 py-4"><div className="flex items-center gap-2"><div className="flex-1">
                  <Progress value={p.progress} color={p.color}/></div><span className="font-semibold">{p.progress}%</span></div></td>
                <td className="px-4 py-4">{userById(p.leadId)?.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-muted">{fmtDate(p.due)}</td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      <ProjectWizardModal open={create} onClose={()=>setCreate(false)}/>
    </div>
  );
}
