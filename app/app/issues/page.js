"use client";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Plus, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Button, Dropdown, EmptyState, MenuItem, PriorityBadge, StatusBadge } from "@/components/ui";
import { IssueDetailModal, IssueFormModal } from "@/components/modals";
import { fmtDate, cn } from "@/lib/utils";

const PAGE_SIZE = 10;
const PRIORITY_ORDER = { Urgent:0, High:1, Medium:2, Low:3 };

export default function IssuesPage() {
  const { state, dispatch, toast, userById, projectById } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [assignee, setAssignee] = useState("All");
  const [sortKey, setSortKey] = useState("due");
  const [sortDir, setSortDir] = useState(1);
  const [page, setPage] = useState(1);
  const [checked, setChecked] = useState([]);
  const [create, setCreate] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);

  const filtered = useMemo(()=>{
    let list = state.issues.filter(i=>
      (status==="All"||i.status===status) &&
      (priority==="All"||i.priority===priority) &&
      (assignee==="All"||i.assigneeId===assignee) &&
      (i.title+" "+i.code).toLowerCase().includes(query.toLowerCase()));
    const val = (i)=> sortKey==="priority" ? PRIORITY_ORDER[i.priority]
      : sortKey==="points" ? i.points : sortKey==="title" ? i.title : i.due;
    list = [...list].sort((a,b)=> (val(a)<val(b)?-1:val(a)>val(b)?1:0)*sortDir);
    return list;
  }, [state.issues, query, status, priority, assignee, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(filtered.length/PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const rows = filtered.slice((safePage-1)*PAGE_SIZE, safePage*PAGE_SIZE);
  const resetPage = (fn)=>(v)=>{ fn(v); setPage(1); };

  function toggleSort(key) {
    if (sortKey===key) setSortDir(d=>-d);
    else { setSortKey(key); setSortDir(1); }
  }
  const SortHead = ({ label, k, className }) => (
    <th className={cn("px-4 py-3.5 font-bold", className)}>
      <button onClick={()=>toggleSort(k)} className="focus-ring inline-flex items-center gap-1 rounded-md uppercase hover:text-ink"
        aria-label={`Sort by ${label}`}>{label}
        {sortKey===k && (sortDir===1 ? <ArrowUp size={13}/> : <ArrowDown size={13}/>)}</button></th>
  );
  const toggleCheck=(id)=>setChecked(c=>c.includes(id)?c.filter(x=>x!==id):[...c,id]);
  function bulk(nextStatus) {
    dispatch({ type:"bulkIssueStatus", ids:checked, status:nextStatus });
    toast(`${checked.length} issue${checked.length===1?"":"s"} moved to ${nextStatus}`);
    setChecked([]);
  }

  return (
    <div className="animate-rise space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold tracking-tight">Issues</h2>
        <p className="mt-1.5 text-muted">{filtered.length} of {state.issues.length} issues · filter, sort and bulk-update.</p></div>
        <Button onClick={()=>setCreate(true)}><Plus size={17}/> New issue</Button>
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-56 flex-1 sm:max-w-xs">
          <Search size={17} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted"/>
          <input className="input pl-10" value={query} onChange={e=>resetPage(setQuery)(e.target.value)}
            placeholder="Search issues…" aria-label="Search issues"/></label>
        {[["Status",status,resetPage(setStatus),["All","Backlog","In progress","In review","Done"]],
          ["Priority",priority,resetPage(setPriority),["All","Urgent","High","Medium","Low"]]].map(([label,value,onChange,opts])=>(
          <label key={label} className="flex items-center gap-2 text-sm font-semibold text-muted">{label}
            <select className="input w-auto py-2.5" value={value} onChange={e=>onChange(e.target.value)} aria-label={`Filter by ${label.toLowerCase()}`}>
              {opts.map(o=><option key={o}>{o}</option>)}</select></label>))}
        <label className="flex items-center gap-2 text-sm font-semibold text-muted">Assignee
          <select className="input w-auto py-2.5" value={assignee} onChange={e=>resetPage(setAssignee)(e.target.value)} aria-label="Filter by assignee">
            <option value="All">Everyone</option>
            {state.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
          </select></label>
      </div>

      {checked.length>0 && (
        <div className="animate-pop flex flex-wrap items-center gap-3 rounded-2xl bg-sidebar px-5 py-3.5 text-white shadow-pop" role="region" aria-label="Bulk actions">
          <p className="text-sm font-bold">{checked.length} selected</p>
          <span className="text-sm text-slate-300">Move to:</span>
          {["Backlog","In progress","In review","Done"].map(s=>(
            <button key={s} onClick={()=>bulk(s)}
              className="focus-ring rounded-lg bg-white/10 px-3 py-1.5 text-sm font-semibold hover:bg-white/20">{s}</button>))}
          <button onClick={()=>setChecked([])} className="ml-auto text-sm font-semibold text-slate-300 hover:text-white">Clear</button>
        </div>)}

      <div className="card overflow-hidden">
        {rows.length===0 ? <EmptyState title="No issues match these filters"
            body="Loosen a filter, or create the issue you are looking for."
            action={<Button onClick={()=>setCreate(true)}><Plus size={16}/> New issue</Button>}/>
        : <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left text-sm">
              <thead><tr className="border-b border-line bg-slate-50 text-xs tracking-wide text-muted uppercase">
                <th className="px-5 py-3.5"><input type="checkbox" aria-label="Select all on this page"
                  checked={rows.every(r=>checked.includes(r.id))}
                  onChange={e=>setChecked(e.target.checked ? [...new Set([...checked,...rows.map(r=>r.id)])]
                    : checked.filter(id=>!rows.some(r=>r.id===id)))}
                  className="h-4 w-4 accent-indigo-600"/></th>
                <SortHead label="Issue" k="title"/><th className="px-4 py-3.5 font-bold">Project</th>
                <th className="px-4 py-3.5 font-bold">Status</th><SortHead label="Priority" k="priority"/>
                <th className="px-4 py-3.5 font-bold">Assignee</th><SortHead label="Due" k="due"/>
                <SortHead label="Pts" k="points"/><th className="px-4 py-3.5"><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody className="divide-y divide-line">{rows.map(issue=>(
                <tr key={issue.id} className={cn("transition hover:bg-indigo-50/30", checked.includes(issue.id)&&"bg-indigo-50/60")}>
                  <td className="px-5 py-4"><input type="checkbox" aria-label={`Select ${issue.code}`}
                    checked={checked.includes(issue.id)} onChange={()=>toggleCheck(issue.id)}
                    className="h-4 w-4 accent-indigo-600"/></td>
                  <td className="max-w-72 px-4 py-4">
                    <button onClick={()=>setSelected(issue)} className="focus-ring block rounded-md text-left">
                      <span className="block truncate font-semibold hover:text-brand">{issue.title}</span>
                      <span className="text-xs text-muted">{issue.code} · {issue.type}</span></button></td>
                  <td className="px-4 py-4 whitespace-nowrap">{projectById(issue.projectId)?.name}</td>
                  <td className="px-4 py-4"><StatusBadge status={issue.status}/></td>
                  <td className="px-4 py-4"><PriorityBadge priority={issue.priority}/></td>
                  <td className="px-4 py-4"><span className="flex items-center gap-2">
                    <Avatar user={userById(issue.assigneeId)} size={28}/>
                    <span className="whitespace-nowrap">{userById(issue.assigneeId)?.name}</span></span></td>
                  <td className="px-4 py-4 whitespace-nowrap text-muted">{fmtDate(issue.due)}</td>
                  <td className="px-4 py-4 font-semibold">{issue.points}</td>
                  <td className="px-4 py-4">
                    <Dropdown label={<MoreHorizontal size={18}/>} buttonClass="p-2 min-h-10">
                      <MenuItem onClick={()=>setSelected(issue)}>Open details</MenuItem>
                      <MenuItem onClick={()=>setEditing(issue)}><Pencil size={15}/> Edit issue</MenuItem>
                      <MenuItem onClick={()=>{ dispatch({type:"updateIssue",id:issue.id,patch:{status:"Done"}});
                        toast(`${issue.code} marked done`); }}>Mark done</MenuItem>
                    </Dropdown></td>
                </tr>))}</tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-4 text-sm">
            <p className="text-muted">Page <span className="font-bold text-ink">{safePage}</span> of {pages}
              · showing {rows.length} of {filtered.length}</p>
            <div className="flex gap-2">
              <Button variant="ghost" disabled={safePage<=1} onClick={()=>setPage(p=>p-1)}>
                <ChevronLeft size={16}/> Previous</Button>
              <Button variant="ghost" disabled={safePage>=pages} onClick={()=>setPage(p=>p+1)}>
                Next <ChevronRight size={16}/></Button>
            </div>
          </div>
        </>}
      </div>

      <IssueFormModal open={create} onClose={()=>setCreate(false)}/>
      <IssueDetailModal issue={selected} onClose={()=>setSelected(null)}
        onEdit={i=>{ setSelected(null); setEditing(i); }}/>
      <IssueFormModal open={!!editing} onClose={()=>setEditing(null)} issue={editing}/>
    </div>
  );
}
