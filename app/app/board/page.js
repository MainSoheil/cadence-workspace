"use client";
import { useMemo, useState } from "react";
import { MessageSquare, Plus, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Button, PriorityBadge } from "@/components/ui";
import { IssueDetailModal, IssueFormModal } from "@/components/modals";
import { cn, fmtDate } from "@/lib/utils";

const COLUMNS = [
  { status:"Backlog", dot:"bg-slate-400", hint:"Shaped, not started" },
  { status:"In progress", dot:"bg-indigo-500", hint:"Actively being built" },
  { status:"In review", dot:"bg-amber-500", hint:"Waiting on feedback" },
  { status:"Done", dot:"bg-emerald-500", hint:"Shipped this cycle" },
];

export default function BoardPage() {
  const { state, dispatch, toast, userById, projectById } = useStore();
  const [query, setQuery] = useState("");
  const [projectFilter, setProjectFilter] = useState("All");
  const [dragId, setDragId] = useState(null);
  const [dropCol, setDropCol] = useState(null);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [createIn, setCreateIn] = useState(null);

  const visible = useMemo(()=>state.issues.filter(i=>
    (projectFilter==="All" || i.projectId===projectFilter) &&
    (i.title+" "+i.code).toLowerCase().includes(query.toLowerCase())),
  [state.issues, query, projectFilter]);

  function drop(status) {
    if (!dragId) return;
    const issue = state.issues.find(i=>i.id===dragId);
    if (issue && issue.status!==status) {
      dispatch({ type:"updateIssue", id:dragId, patch:{ status } });
      toast(`${issue.code} moved to ${status}`);
    }
    setDragId(null); setDropCol(null);
  }

  return (
    <div className="animate-rise space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold tracking-tight">Board</h2>
        <p className="mt-1.5 text-muted">Drag cards between columns — changes persist and update everywhere.</p></div>
        <Button onClick={()=>setCreateIn("Backlog")}><Plus size={17}/> New issue</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-sm">
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"/>
          <input className="input pl-10" value={query} onChange={e=>setQuery(e.target.value)}
            placeholder="Filter board…" aria-label="Filter board"/></label>
        <select className="input w-auto" value={projectFilter} onChange={e=>setProjectFilter(e.target.value)}
          aria-label="Filter by project">
          <option value="All">All projects</option>
          {state.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6">
        <div className="grid min-w-[1080px] grid-cols-4 gap-4">
          {COLUMNS.map(col=>{
            const cards = visible.filter(i=>i.status===col.status);
            return (
              <section key={col.status} aria-label={`${col.status} column`}
                onDragOver={e=>{ e.preventDefault(); setDropCol(col.status); }}
                onDragLeave={()=>setDropCol(null)}
                onDrop={e=>{ e.preventDefault(); drop(col.status); }}
                className={cn("flex min-h-[520px] flex-col rounded-3xl bg-slate-100/70 p-3 ring-1 ring-line transition",
                  dropCol===col.status && "drop-active")}>
                <header className="flex items-center gap-2 px-2 py-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dot}`}/>
                  <h3 className="text-sm font-bold tracking-wide uppercase">{col.status}</h3>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-bold text-muted ring-1 ring-line">{cards.length}</span>
                  <button aria-label={`Add issue to ${col.status}`} onClick={()=>setCreateIn(col.status)}
                    className="focus-ring ml-auto rounded-lg p-1.5 text-muted hover:bg-white hover:text-brand"><Plus size={17}/></button>
                </header>
                <p className="px-2 pb-3 text-xs text-muted">{col.hint}</p>
                <div className="flex-1 space-y-2.5">
                  {cards.map(issue=>{ const project=projectById(issue.projectId); return (
                    <article key={issue.id} draggable
                      onDragStart={e=>{ setDragId(issue.id); e.dataTransfer.effectAllowed="move";
                        e.dataTransfer.setData("text/plain", issue.id); }}
                      onDragEnd={()=>{ setDragId(null); setDropCol(null); }}
                      className={cn("cursor-grab rounded-2xl border border-line bg-white p-4 shadow-sm transition hover:shadow-card active:cursor-grabbing",
                        dragId===issue.id && "dragging")}>
                      <button onClick={()=>setSelected(issue)} className="focus-ring block w-full rounded-lg text-left">
                        <p className="flex items-center gap-2 text-xs font-bold text-muted">
                          <span className="h-2 w-2 rounded-full" style={{background:project?.color}}/>
                          {issue.code} · {project?.name}</p>
                        <h4 className="mt-1.5 leading-5 font-semibold">{issue.title}</h4>
                      </button>
                      <div className="mt-3 flex items-center gap-2">
                        <PriorityBadge priority={issue.priority}/>
                        <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-muted">{issue.points} pts</span>
                        <span className="ml-auto flex items-center gap-2 text-xs text-muted">
                          {issue.comments.length>0 && <span className="flex items-center gap-1"><MessageSquare size={13}/>{issue.comments.length}</span>}
                          <Avatar user={userById(issue.assigneeId)} size={26}/></span>
                      </div>
                      <p className="mt-2.5 text-xs text-muted">Due {fmtDate(issue.due)}</p>
                    </article>); })}
                  {cards.length===0 && <p className="rounded-2xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-muted">
                    Nothing here. Drag a card in, or add one.</p>}
                </div>
                <button onClick={()=>setCreateIn(col.status)}
                  className="focus-ring mt-3 flex min-h-11 items-center justify-center gap-1.5 rounded-2xl text-sm font-semibold text-muted transition hover:bg-white hover:text-brand">
                  <Plus size={16}/> Add issue</button>
              </section>); })}
        </div>
      </div>

      <IssueDetailModal issue={selected} onClose={()=>setSelected(null)}
        onEdit={i=>{ setSelected(null); setEditing(i); }}/>
      <IssueFormModal open={!!editing} onClose={()=>setEditing(null)} issue={editing}/>
      <IssueFormModal open={!!createIn} onClose={()=>setCreateIn(null)} defaultStatus={createIn||"Backlog"}/>
    </div>
  );
}
