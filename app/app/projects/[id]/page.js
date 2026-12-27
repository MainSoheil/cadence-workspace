"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, ArrowLeft, CalendarDays, CircleDot, Pencil, Plus, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { activity, milestones } from "@/lib/data";
import { Avatar, AvatarStack, Button, Dropdown, EmptyState, Field, MenuItem,
  Modal, PriorityBadge, Progress, StatusBadge } from "@/components/ui";
import { ConfirmModal, IssueDetailModal, IssueFormModal } from "@/components/modals";
import { fmtDate, money } from "@/lib/utils";

export default function ProjectDetailPage({ params }) {
  const { id } = use(params);
  const { state, dispatch, toast, userById } = useStore();
  const router = useRouter();
  const project = state.projects.find(p=>p.id===id);
  const [edit, setEdit] = useState(false);
  const [archive, setArchive] = useState(false);
  const [newIssue, setNewIssue] = useState(false);
  const [selected, setSelected] = useState(null);
  const [editingIssue, setEditingIssue] = useState(null);
  const [form, setForm] = useState({});

  if (!project) return (
    <div className="card"><EmptyState title="Project not found"
      body="This project may have been archived, or the link is out of date."
      action={<Link href="/app/projects"><Button>Back to projects</Button></Link>}/></div>
  );
  const issues = state.issues.filter(i=>i.projectId===project.id);
  const open = issues.filter(i=>i.status!=="Done");
  const projectMilestones = milestones.filter(m=>m.projectId===project.id);
  const shownMilestones = projectMilestones.length ? projectMilestones : [
    { id:"x1", name:"Discovery & scope", progress:Math.min(100,project.progress+25), due:project.due },
    { id:"x2", name:"Build & review", progress:project.progress, due:project.due },
    { id:"x3", name:"Launch", progress:Math.max(0,project.progress-35), due:project.due },
  ];

  function saveEdit(e) {
    e.preventDefault();
    if (form.name.trim().length<3) { toast("Project name is too short","error"); return; }
    dispatch({ type:"updateProject", id:project.id, patch:form });
    toast("Project updated"); setEdit(false);
  }

  return (
    <div className="animate-rise space-y-6">
      <Link href="/app/projects" className="inline-flex items-center gap-1.5 text-sm font-bold text-muted hover:text-brand">
        <ArrowLeft size={16}/> All projects</Link>

      <section className="card overflow-hidden">
        <div className="h-2" style={{ background:project.color }}/>
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start gap-5">
            <span className="flex h-16 w-16 items-center justify-center rounded-3xl font-display text-lg font-bold text-white" style={{background:project.color}}>{project.key}</span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-3xl font-bold tracking-tight">{project.name}</h2>
                <StatusBadge status={project.status}/></div>
              <p className="mt-2 max-w-2xl leading-6 text-muted">{project.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted">
                <span className="flex items-center gap-2"><CalendarDays size={16}/> Due {fmtDate(project.due)}</span>
                <span className="flex items-center gap-2"><CircleDot size={16}/> {open.length} open issues</span>
                <span className="flex items-center gap-2"><Wallet size={16}/> {money(project.spent)} of {money(project.budget)}</span>
                <span className="flex items-center gap-2">Lead <Avatar user={userById(project.leadId)} size={24}/>
                  <span className="font-semibold text-ink">{userById(project.leadId)?.name}</span></span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={()=>setNewIssue(true)}><Plus size={16}/> New issue</Button>
              <Dropdown label="Actions" buttonClass="ring-1 ring-line bg-white">
                <MenuItem onClick={()=>{ setForm({ name:project.name, description:project.description,
                  status:project.status, due:project.due, progress:project.progress }); setEdit(true); }}>
                  <Pencil size={16}/> Edit project</MenuItem>
                <MenuItem danger onClick={()=>setArchive(true)}><Archive size={16}/> Archive project</MenuItem>
              </Dropdown>
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-3">
            {[["Progress",`${project.progress}%`,project.progress],["Health score",`${project.health}/100`,project.health],
              ["Budget used",`${Math.round(project.spent/project.budget*100)}%`,Math.round(project.spent/project.budget*100)]].map(([label,value,pct])=>(
              <div key={label} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-muted">{label}</p>
                <p className="mt-1 font-display text-2xl font-bold">{value}</p>
                <div className="mt-2.5"><Progress value={pct} color={project.color}/></div>
              </div>))}
          </div>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-6 xl:col-span-2" aria-label="Project issues">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Issues ({issues.length})</h3>
            <Link href="/app/board" className="text-sm font-bold text-brand hover:underline">Open board →</Link></div>
          {issues.length===0
            ? <EmptyState title="No issues yet" body="Create the first issue to start delivery."
                action={<Button onClick={()=>setNewIssue(true)}><Plus size={16}/> New issue</Button>}/>
            : <ul className="divide-y divide-line">{issues.map(issue=>(
              <li key={issue.id}>
                <button onClick={()=>setSelected(issue)}
                  className="focus-ring flex w-full items-center gap-3 rounded-xl px-2 py-3.5 text-left transition hover:bg-indigo-50/40">
                  <span className="w-20 shrink-0 text-xs font-bold text-muted">{issue.code}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{issue.title}</span>
                    <span className="text-xs text-muted">{issue.type} · due {fmtDate(issue.due)}</span></span>
                  <PriorityBadge priority={issue.priority}/>
                  <span className="hidden sm:block"><StatusBadge status={issue.status}/></span>
                  <Avatar user={userById(issue.assigneeId)} size={30}/>
                </button></li>))}</ul>}
        </section>

        <div className="space-y-6">
          <section className="card p-6" aria-label="Milestones">
            <h3 className="mb-4 font-display text-lg font-bold">Milestones</h3>
            <ul className="space-y-4">{shownMilestones.map(m=>(
              <li key={m.id}>
                <div className="mb-1.5 flex justify-between gap-3 text-sm">
                  <span className="font-semibold">{m.name}</span><span className="font-bold text-brand">{m.progress}%</span></div>
                <Progress value={m.progress} color={project.color}/>
                <p className="mt-1 text-xs text-muted">Due {fmtDate(m.due)}</p></li>))}</ul>
          </section>
          <section className="card p-6" aria-label="Team">
            <h3 className="mb-4 font-display text-lg font-bold">Team</h3>
            <ul className="space-y-3">{project.memberIds.map(mid=>{ const u=userById(mid); if(!u) return null; return (
              <li key={mid} className="flex items-center gap-3 text-sm">
                <Avatar user={u} size={34}/>
                <span className="min-w-0 flex-1"><span className="block truncate font-semibold">{u.name}</span>
                <span className="block truncate text-xs text-muted">{u.title}</span></span>
                {mid===project.leadId && <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-bold text-brand">Lead</span>}
              </li>); })}</ul>
            <div className="mt-4 border-t border-line pt-4">
              <AvatarStack users={project.memberIds.map(userById).filter(Boolean)} max={6}/></div>
          </section>
          <section className="card p-6" aria-label="Activity">
            <h3 className="mb-4 font-display text-lg font-bold">Activity</h3>
            <ul className="space-y-3.5">{activity.slice(0,4).map(a=>{ const u=userById(a.userId); return (
              <li key={a.id} className="flex gap-3 text-sm"><Avatar user={u} size={30}/>
                <p className="leading-5"><span className="font-semibold">{u?.name}</span>{" "}
                <span className="text-slate-600">{a.text}</span>
                <span className="block text-xs text-muted">{a.at}</span></p></li>); })}</ul>
          </section>
        </div>
      </div>

      <Modal open={edit} onClose={()=>setEdit(false)} title="Edit project">
        <form onSubmit={saveEdit} className="space-y-4">
          <Field label="Name"><input className="input" value={form.name||""}
            onChange={e=>setForm(f=>({ ...f, name:e.target.value }))}/></Field>
          <Field label="Description"><textarea rows={3} className="input resize-none" value={form.description||""}
            onChange={e=>setForm(f=>({ ...f, description:e.target.value }))}/></Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Status"><select className="input" value={form.status||"On track"}
              onChange={e=>setForm(f=>({ ...f, status:e.target.value }))}>
              {["On track","At risk","Blocked"].map(s=><option key={s}>{s}</option>)}</select></Field>
            <Field label="Due date"><input type="date" className="input" value={form.due||""}
              onChange={e=>setForm(f=>({ ...f, due:e.target.value }))}/></Field>
            <Field label="Progress %"><input type="number" min="0" max="100" className="input" value={form.progress??0}
              onChange={e=>setForm(f=>({ ...f, progress:Math.max(0,Math.min(100,Number(e.target.value))) }))}/></Field>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={()=>setEdit(false)}>Cancel</Button>
            <Button type="submit">Save changes</Button></div>
        </form>
      </Modal>
      <ConfirmModal open={archive} onClose={()=>setArchive(false)} danger
        title={`Archive ${project.name}?`}
        body="The project leaves your active workspace. In the real product this is reversible for 30 days; in this demo it is removed from local state."
        confirmLabel="Archive project"
        onConfirm={()=>{ dispatch({type:"archiveProject",id:project.id}); toast(`${project.name} archived`); router.push("/app/projects"); }}/>
      <IssueFormModal open={newIssue} onClose={()=>setNewIssue(false)} defaultProjectId={project.id}/>
      <IssueDetailModal issue={selected} onClose={()=>setSelected(null)}
        onEdit={(i)=>{ setSelected(null); setEditingIssue(i); }}/>
      <IssueFormModal open={!!editingIssue} onClose={()=>setEditingIssue(null)} issue={editingIssue}/>
    </div>
  );
}
