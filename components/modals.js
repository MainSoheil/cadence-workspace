"use client";
// Feature dialogs: issue create/edit/detail, project creation wizard, invites.
import { useEffect, useState } from "react";
import { Send, Trash2, Archive } from "lucide-react";
import { Modal, Button, Field, Avatar, StatusBadge, PriorityBadge } from "./ui";
import { useStore } from "@/lib/store";
import { teamService } from "@/lib/services";
import { uid, fmtDate } from "@/lib/utils";

export function IssueFormModal({ open, onClose, issue, defaultStatus="Backlog", defaultProjectId }) {
  const { state, dispatch, toast } = useStore();
  const [form, setForm] = useState({});
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (open) setForm(issue || { title:"", type:"Feature", priority:"Medium", status:defaultStatus,
      projectId: defaultProjectId || state.projects[0]?.id, assigneeId: state.session?.id || "u1",
      points:3, due:"2027-02-01", description:"" });
    setErrors({});
  }, [open, issue, defaultStatus, defaultProjectId]); // eslint-disable-line
  const set = (k,v)=>setForm(f=>({ ...f, [k]:v }));

  function submit(e) {
    e.preventDefault();
    const errs = {};
    if (!form.title || form.title.trim().length < 6) errs.title = "Give the issue a clear title (at least 6 characters).";
    if (!form.projectId) errs.projectId = "Choose a project.";
    if (!form.due) errs.due = "Pick a due date.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    if (issue) {
      dispatch({ type:"updateIssue", id:issue.id, patch:form });
      toast(`Updated ${issue.code}`);
    } else {
      const project = state.projects.find(p=>p.id===form.projectId);
      const code = `${project?.key || "CAD"}-${140 + state.issues.length}`;
      dispatch({ type:"addIssue", issue:{ ...form, id:uid("i"), code, labels:["frontend"],
        comments:[], reporterId: state.session?.id || "u1", createdAt:new Date().toISOString() } });
      toast(`Created ${code} · ${form.title.trim()}`);
    }
    onClose();
  }

  return <Modal open={open} onClose={onClose} wide title={issue ? `Edit ${issue.code}` : "New issue"}
    subtitle="Issues are the unit of delivery — small, owned, and dated.">
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Title" error={errors.title}>
        <input className={`input ${errors.title?"input-error":""}`} value={form.title||""}
          onChange={e=>set("title",e.target.value)} placeholder="e.g. Add saved filters to issues view" /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Project" error={errors.projectId}>
          <select className="input" value={form.projectId||""} onChange={e=>set("projectId",e.target.value)}>
            {state.projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Assignee">
          <select className="input" value={form.assigneeId||""} onChange={e=>set("assigneeId",e.target.value)}>
            {state.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
        <Field label="Due date" error={errors.due}>
          <input type="date" className="input" value={form.due||""} onChange={e=>set("due",e.target.value)} /></Field>
        <Field label="Status">
          <select className="input" value={form.status||"Backlog"} onChange={e=>set("status",e.target.value)}>
            {["Backlog","In progress","In review","Done"].map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field label="Priority">
          <select className="input" value={form.priority||"Medium"} onChange={e=>set("priority",e.target.value)}>
            {["Urgent","High","Medium","Low"].map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field label="Type">
          <select className="input" value={form.type||"Feature"} onChange={e=>set("type",e.target.value)}>
            {["Feature","Bug","Design","Chore"].map(s=><option key={s}>{s}</option>)}</select></Field>
      </div>
      <Field label="Description">
        <textarea rows={3} className="input resize-none" value={form.description||""}
          onChange={e=>set("description",e.target.value)} placeholder="Context, acceptance criteria, links…" /></Field>
      <div className="flex justify-end gap-2 pt-1">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit">{issue ? "Save changes" : "Create issue"}</Button>
      </div>
    </form>
  </Modal>;
}

export function IssueDetailModal({ issue, onClose, onEdit }) {
  const { state, dispatch, toast, userById, projectById } = useStore();
  const [comment, setComment] = useState("");
  if (!issue) return null;
  const live = state.issues.find(i=>i.id===issue.id) || issue;
  const project = projectById(live.projectId);
  const patch = (p)=>{ dispatch({ type:"updateIssue", id:live.id, patch:p }); };
  function addComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    dispatch({ type:"addComment", issueId:live.id,
      comment:{ id:uid("c"), authorId:state.session?.id || "u1", body:comment.trim(), at:new Date().toISOString() } });
    setComment(""); toast("Comment added");
  }
  return <Modal open={!!issue} onClose={onClose} wide title={`${live.code} · ${live.title}`}
    subtitle={project ? `${project.name} · due ${fmtDate(live.due)} · ${live.points} points` : ""}>
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={live.status} /><PriorityBadge priority={live.priority} />
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold">{live.type}</span>
        {live.labels?.map(l=><span key={l} className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-brand">#{l}</span>)}
      </div>
      <p className="text-sm leading-6 text-slate-700">{live.description}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Status"><select className="input" value={live.status} onChange={e=>{patch({status:e.target.value}); toast(`${live.code} moved to ${e.target.value}`);}}>
          {["Backlog","In progress","In review","Done"].map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field label="Priority"><select className="input" value={live.priority} onChange={e=>patch({priority:e.target.value})}>
          {["Urgent","High","Medium","Low"].map(s=><option key={s}>{s}</option>)}</select></Field>
        <Field label="Assignee"><select className="input" value={live.assigneeId} onChange={e=>patch({assigneeId:e.target.value})}>
          {state.users.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}</select></Field>
      </div>
      <div>
        <h3 className="mb-3 text-sm font-bold">Comments ({live.comments.length})</h3>
        <div className="space-y-3">
          {live.comments.length===0 && <p className="text-sm text-muted">No comments yet. Start the discussion below.</p>}
          {live.comments.map(c=>{ const a=userById(c.authorId); return (
            <div key={c.id} className="flex gap-3">
              <Avatar user={a} size={32} />
              <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm">
                <p className="font-semibold">{a?.name} <span className="ml-1 font-normal text-muted">{new Date(c.at).toLocaleDateString("en-GB")}</span></p>
                <p className="mt-0.5 text-slate-700">{c.body}</p></div>
            </div>); })}
        </div>
        <form onSubmit={addComment} className="mt-4 flex gap-2">
          <input className="input flex-1" value={comment} onChange={e=>setComment(e.target.value)}
            placeholder="Add a comment…" aria-label="Add a comment" />
          <Button type="submit" aria-label="Send comment"><Send size={16} /></Button>
        </form>
      </div>
      <div className="flex justify-between border-t border-line pt-4">
        <Button variant="ghost" onClick={()=>onEdit(live)}>Edit details</Button>
        <Button variant="ghost" onClick={onClose}>Done</Button>
      </div>
    </div>
  </Modal>;
}

export function ProjectWizardModal({ open, onClose }) {
  const { state, dispatch, toast } = useStore();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name:"", key:"", description:"", due:"2027-03-01", memberIds:["u1"], color:"#4F46E5" });
  const [errors, setErrors] = useState({});
  useEffect(()=>{ if (open) { setStep(0); setErrors({});
    setForm({ name:"", key:"", description:"", due:"2027-03-01", memberIds:[state.session?.id||"u1"], color:"#4F46E5" }); } }, [open]); // eslint-disable-line
  const set=(k,v)=>setForm(f=>({ ...f, [k]:v }));

  function next() {
    const errs={};
    if (step===0) {
      if (form.name.trim().length<3) errs.name="Name your project (at least 3 characters).";
      if (!/^[A-Z]{2,5}$/.test(form.key)) errs.key="Key must be 2–5 uppercase letters, e.g. CAD.";
      if (state.projects.some(p=>p.key===form.key)) errs.key="That key is already used by another project.";
    }
    if (step===1 && form.memberIds.length===0) errs.members="Add at least one team member.";
    setErrors(errs);
    if (!Object.keys(errs).length) setStep(s=>Math.min(2,s+1));
  }
  function create() {
    dispatch({ type:"addProject", project:{ id:uid("p"), ...form, name:form.name.trim(),
      status:"On track", leadId: state.session?.id || "u1", progress:0, health:100, budget:20000, spent:0 } });
    toast(`Project ${form.key} created`);
    onClose();
  }
  const toggleMember=(id)=>set("memberIds", form.memberIds.includes(id)
    ? form.memberIds.filter(m=>m!==id) : [...form.memberIds,id]);

  return <Modal open={open} onClose={onClose} wide title="Create project"
    subtitle={`Step ${step+1} of 3 · ${["Details","Team","Review"][step]}`}>
    <div className="mb-6 flex gap-2" aria-hidden="true">
      {[0,1,2].map(i=><span key={i} className={`h-1.5 flex-1 rounded-full ${i<=step?"bg-brand":"bg-slate-200"}`} />)}
    </div>
    {step===0 && <div className="space-y-4">
      <Field label="Project name" error={errors.name}>
        <input className={`input ${errors.name?"input-error":""}`} value={form.name}
          onChange={e=>{ set("name",e.target.value);
            if (!form.key) set("key", e.target.value.replace(/[^A-Za-z ]/g,"").split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,4)); }}
          placeholder="e.g. Customer Portal" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project key" error={errors.key} hint="Prefixes issue codes, e.g. CAD-101.">
          <input className={`input uppercase ${errors.key?"input-error":""}`} value={form.key} maxLength={5}
            onChange={e=>set("key",e.target.value.toUpperCase())} placeholder="CAD" /></Field>
        <Field label="Target date">
          <input type="date" className="input" value={form.due} onChange={e=>set("due",e.target.value)} /></Field>
      </div>
      <Field label="Description">
        <textarea rows={3} className="input resize-none" value={form.description}
          onChange={e=>set("description",e.target.value)} placeholder="What outcome does this project deliver?" /></Field>
      <Field label="Colour">
        <div className="flex gap-2">{["#4F46E5","#0E9F8A","#F59E0B","#E11D63","#0284C7","#65A30D"].map(c=>(
          <button key={c} type="button" aria-label={`Colour ${c}`} onClick={()=>set("color",c)}
            className={`h-10 w-10 rounded-xl transition ${form.color===c?"ring-2 ring-ink ring-offset-2":"hover:scale-105"}`}
            style={{ background:c }} />))}</div></Field>
    </div>}
    {step===1 && <div>
      <p className="mb-3 text-sm text-muted">Who is delivering this project?</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {state.users.map(u=>{ const on=form.memberIds.includes(u.id); return (
          <button key={u.id} type="button" aria-pressed={on} onClick={()=>toggleMember(u.id)}
            className={`focus-ring flex items-center gap-3 rounded-2xl border p-3 text-left transition ${on?"border-indigo-300 bg-indigo-50":"border-line hover:bg-slate-50"}`}>
            <Avatar user={u} size={34} />
            <span className="min-w-0"><span className="block truncate text-sm font-semibold">{u.name}</span>
            <span className="block truncate text-xs text-muted">{u.title}</span></span>
            <span className={`ml-auto flex h-5 w-5 items-center justify-center rounded-md text-xs text-white ${on?"bg-brand":"bg-slate-200"}`}>{on?"✓":""}</span>
          </button>); })}
      </div>
      {errors.members && <p className="field-error">{errors.members}</p>}
    </div>}
    {step===2 && <div className="rounded-2xl bg-slate-50 p-5 text-sm">
      <p className="font-display text-lg font-bold">{form.name} <span className="text-muted">· {form.key}</span></p>
      <p className="mt-1 text-muted">{form.description || "No description yet."}</p>
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div><dt className="text-muted">Target date</dt><dd className="font-semibold">{fmtDate(form.due)}</dd></div>
        <div><dt className="text-muted">Team</dt><dd className="font-semibold">{form.memberIds.length} people</dd></div>
        <div><dt className="text-muted">Status</dt><dd className="font-semibold">On track</dd></div>
        <div><dt className="text-muted">Lead</dt><dd className="font-semibold">{state.session?.name || "You"}</dd></div>
      </dl></div>}
    <div className="mt-6 flex justify-between">
      <Button variant="ghost" onClick={()=> step===0 ? onClose() : setStep(s=>s-1)}>{step===0?"Cancel":"Back"}</Button>
      {step<2 ? <Button onClick={next}>Continue</Button> : <Button onClick={create}>Create project</Button>}
    </div>
  </Modal>;
}

export function InviteModal({ open, onClose }) {
  const { toast } = useStore();
  const [email, setEmail] = useState(""); const [role, setRole] = useState("Member");
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try { await teamService.invite(email); toast(`Invite sent to ${email} as ${role}`); setEmail(""); onClose(); }
    catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  return <Modal open={open} onClose={onClose} title="Invite teammate"
    subtitle="They will receive an email with a join link (simulated in this demo).">
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Email address" error={error}>
        <input type="email" className={`input ${error?"input-error":""}`} value={email}
          onChange={e=>setEmail(e.target.value)} placeholder="teammate@company.com" /></Field>
      <Field label="Role">
        <select className="input" value={role} onChange={e=>setRole(e.target.value)}>
          {["Admin","Member","Guest"].map(r=><option key={r}>{r}</option>)}</select></Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={busy}>{busy?"Sending…":"Send invite"}</Button>
      </div>
    </form>
  </Modal>;
}

export function ConfirmModal({ open, onClose, title, body, confirmLabel, onConfirm, danger }) {
  return <Modal open={open} onClose={onClose} title={title}>
    <p className="text-sm leading-6 text-muted">{body}</p>
    <div className="mt-6 flex justify-end gap-2">
      <Button variant="ghost" onClick={onClose}>Cancel</Button>
      <Button variant={danger?"danger":"primary"} onClick={()=>{ onConfirm(); onClose(); }}>
        {danger ? <Trash2 size={16}/> : <Archive size={16}/>} {confirmLabel}</Button>
    </div>
  </Modal>;
}
