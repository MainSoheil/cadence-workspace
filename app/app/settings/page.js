"use client";
import { useState } from "react";
import { Check, CreditCard, Laptop, MonitorSmartphone, ShieldCheck, Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { Avatar, Button, Field, Modal, Tabs, Toggle } from "@/components/ui";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { state, dispatch, toast } = useStore();
  const [tab, setTab] = useState("profile");
  const [profile, setProfile] = useState(null);
  const [errors, setErrors] = useState({});
  const [workspace, setWorkspace] = useState({ name:"Product", slug:"product", timezone:"Asia/Tehran", weekStart:"Monday" });
  const [prefs, setPrefs] = useState({ mentions:true, assigned:true, digest:true, health:false, marketing:false });
  const [sessions, setSessions] = useState([
    { id:"s1", device:"Windows · Chrome", place:"Tehran, Iran", current:true },
    { id:"s2", device:"Galaxy S25 FE · Cadence app", place:"Tehran, Iran", current:false },
    { id:"s3", device:"macOS · Safari", place:"Remote", current:false },
  ]);
  const [upgrade, setUpgrade] = useState(false);
  const [plan, setPlan] = useState("Growth");
  const form = profile || { name:state.session?.name||"", handle:state.session?.handle||"",
    email:state.session?.email||"", title:state.session?.title||"" };
  const set=(k,v)=>setProfile({ ...form, [k]:v });

  function saveProfile(e) {
    e.preventDefault();
    const errs={};
    if (form.name.trim().length<2) errs.name="Please enter your name.";
    if (!/^@[\w.]{3,}$/.test(form.handle)) errs.handle="Handle must start with @ and be at least 3 characters.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email="Enter a valid email address.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch({ type:"updateProfile", patch:form });
    toast("Profile saved");
  }

  return (
    <div className="animate-rise mx-auto max-w-4xl space-y-6">
      <div><h2 className="font-display text-3xl font-bold tracking-tight">Settings</h2>
      <p className="mt-1.5 text-muted">Your profile, workspace and preferences. Changes save to this demo instantly.</p></div>

      <Tabs value={tab} onChange={setTab} tabs={[
        {value:"profile",label:"Profile"},{value:"workspace",label:"Workspace"},
        {value:"notifications",label:"Notifications"},{value:"security",label:"Security"},
        {value:"plan",label:"Plan & billing"}]}/>

      {tab==="profile" && (
        <section className="card p-6 sm:p-8" aria-label="Profile settings">
          <div className="mb-6 flex items-center gap-4">
            <Avatar user={{ ...state.session, name:form.name }} size={64}/>
            <div><p className="font-display text-xl font-bold">{form.name}</p>
            <p className="text-sm text-muted">{form.handle} · {state.session?.role}</p></div>
          </div>
          <form onSubmit={saveProfile} className="grid gap-4 sm:grid-cols-2" noValidate>
            <Field label="Full name" error={errors.name}>
              <input className={`input ${errors.name?"input-error":""}`} value={form.name} onChange={e=>set("name",e.target.value)}/></Field>
            <Field label="Handle" error={errors.handle}>
              <input className={`input ${errors.handle?"input-error":""}`} value={form.handle} onChange={e=>set("handle",e.target.value)}/></Field>
            <Field label="Email address" error={errors.email}>
              <input type="email" className={`input ${errors.email?"input-error":""}`} value={form.email} onChange={e=>set("email",e.target.value)}/></Field>
            <Field label="Job title">
              <input className="input" value={form.title} onChange={e=>set("title",e.target.value)}/></Field>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button type="button" variant="ghost" onClick={()=>{ setProfile(null); setErrors({}); }}>Reset</Button>
              <Button type="submit">Save profile</Button></div>
          </form>
        </section>)}

      {tab==="workspace" && (
        <section className="card p-6 sm:p-8" aria-label="Workspace settings">
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={e=>{ e.preventDefault(); toast("Workspace settings saved"); }}>
            <Field label="Workspace name"><input className="input" value={workspace.name}
              onChange={e=>setWorkspace(w=>({ ...w, name:e.target.value }))}/></Field>
            <Field label="Workspace URL" hint="cadence.app/w/your-slug">
              <input className="input" value={workspace.slug}
                onChange={e=>setWorkspace(w=>({ ...w, slug:e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"") }))}/></Field>
            <Field label="Timezone"><select className="input" value={workspace.timezone}
              onChange={e=>setWorkspace(w=>({ ...w, timezone:e.target.value }))}>
              {["Asia/Tehran","Europe/Berlin","Europe/London","America/New_York","Asia/Dubai","UTC"].map(t=><option key={t}>{t}</option>)}</select></Field>
            <Field label="Week starts on"><select className="input" value={workspace.weekStart}
              onChange={e=>setWorkspace(w=>({ ...w, weekStart:e.target.value }))}>
              {["Saturday","Sunday","Monday"].map(d=><option key={d}>{d}</option>)}</select></Field>
            <div className="flex justify-end sm:col-span-2"><Button type="submit">Save workspace</Button></div>
          </form>
          <div className="mt-8 rounded-2xl bg-rose-50 p-5 ring-1 ring-rose-100">
            <p className="font-bold text-rose-800">Danger zone</p>
            <p className="mt-1 text-sm text-rose-700">Deleting a workspace removes its projects and issues for everyone.</p>
            <Button variant="danger" className="mt-4"
              onClick={()=>toast("Workspace deletion is disabled in this demo","error")}>Delete workspace</Button>
          </div>
        </section>)}

      {tab==="notifications" && (
        <section className="card p-6 sm:p-8" aria-label="Notification preferences">
          <h3 className="mb-2 font-display text-lg font-bold">What reaches you</h3>
          <div className="divide-y divide-line">
            <Toggle label="Mentions" description="When someone @mentions you in a comment."
              checked={prefs.mentions} onChange={v=>{ setPrefs(p=>({ ...p, mentions:v })); toast("Preference saved"); }}/>
            <Toggle label="Assignments" description="When an issue is assigned or reassigned to you."
              checked={prefs.assigned} onChange={v=>{ setPrefs(p=>({ ...p, assigned:v })); toast("Preference saved"); }}/>
            <Toggle label="Daily digest" description="One calm summary at 8:00 instead of many pings."
              checked={prefs.digest} onChange={v=>{ setPrefs(p=>({ ...p, digest:v })); toast("Preference saved"); }}/>
            <Toggle label="Project health alerts" description="When a project slips to At risk or Blocked."
              checked={prefs.health} onChange={v=>{ setPrefs(p=>({ ...p, health:v })); toast("Preference saved"); }}/>
            <Toggle label="Product news" description="Occasional release notes and tips."
              checked={prefs.marketing} onChange={v=>{ setPrefs(p=>({ ...p, marketing:v })); toast("Preference saved"); }}/>
          </div>
        </section>)}

      {tab==="security" && (
        <section className="card p-6 sm:p-8" aria-label="Security settings">
          <div className="mb-6 flex items-start gap-4 rounded-2xl bg-emerald-50 p-5 ring-1 ring-emerald-100">
            <ShieldCheck className="mt-0.5 text-emerald-600" size={22}/>
            <div><p className="font-bold text-emerald-900">Two-factor authentication is on</p>
            <p className="text-sm text-emerald-800">Authenticator app · added for this demo account.</p></div>
            <Button variant="ghost" className="ml-auto"
              onClick={()=>toast("2FA management needs the real backend","error")}>Manage</Button>
          </div>
          <h3 className="mb-3 font-display text-lg font-bold">Active sessions</h3>
          <ul className="divide-y divide-line">
            {sessions.map(s=>(
              <li key={s.id} className="flex items-center gap-4 py-4">
                {s.device.includes("Galaxy") ? <MonitorSmartphone size={22} className="text-muted"/>
                  : <Laptop size={22} className="text-muted"/>}
                <div className="flex-1"><p className="text-sm font-semibold">{s.device}
                  {s.current && <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700">This device</span>}</p>
                <p className="text-sm text-muted">{s.place}</p></div>
                {!s.current && <Button variant="ghost" onClick={()=>{
                  setSessions(list=>list.filter(x=>x.id!==s.id)); toast("Session revoked"); }}>Revoke</Button>}
              </li>))}
          </ul>
        </section>)}

      {tab==="plan" && (
        <section className="space-y-5" aria-label="Plan and billing">
          <div className="card flex flex-wrap items-center gap-5 p-6 sm:p-8">
            <span className="flex h-14 w-14 items-center justify-center rounded-3xl bg-indigo-50 text-brand"><Sparkles size={26}/></span>
            <div className="flex-1"><p className="text-sm font-semibold text-muted">Current plan</p>
              <p className="font-display text-2xl font-bold">{plan} · {state.users.length} members</p>
              <p className="text-sm text-muted">Renews 1 Feb 2027 · billed yearly (demo, no real payment)</p></div>
            <Button onClick={()=>setUpgrade(true)}>Change plan</Button>
          </div>
          <div className="card p-6 sm:p-8">
            <h3 className="mb-4 flex items-center gap-2 font-display text-lg font-bold"><CreditCard size={19}/> Billing</h3>
            <dl className="grid gap-4 text-sm sm:grid-cols-3">
              <div><dt className="text-muted">Payment method</dt><dd className="mt-1 font-semibold">Visa ···· 4242</dd></div>
              <div><dt className="text-muted">Next invoice</dt><dd className="mt-1 font-semibold">$960.00 · 1 Feb 2027</dd></div>
              <div><dt className="text-muted">Billing email</dt><dd className="mt-1 font-semibold">{state.session?.email}</dd></div>
            </dl>
            <Button variant="ghost" className="mt-5"
              onClick={()=>toast("Invoice download needs the real backend","error")}>Download last invoice</Button>
          </div>
        </section>)}

      <Modal open={upgrade} onClose={()=>setUpgrade(false)} title="Choose your plan"
        subtitle="Demo checkout — no payment is taken.">
        <div className="space-y-3">
          {[["Starter","Free","Up to 5 members, 3 projects"],
            ["Growth","$9.60 / user / mo","Unlimited projects, analytics, guests"],
            ["Scale","$23.20 / user / mo","SSO, audit log, API access"]].map(([name,price,body])=>(
            <button key={name} onClick={()=>{ setPlan(name); setUpgrade(false); toast(`Plan changed to ${name} (demo)`); }}
              aria-pressed={plan===name}
              className={cn("focus-ring flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition",
                plan===name ? "border-brand bg-indigo-50" : "border-line hover:bg-slate-50")}>
              <span className="flex-1"><span className="block font-display text-lg font-bold">{name}</span>
              <span className="text-sm text-muted">{body}</span></span>
              <span className="font-bold">{price}</span>
              {plan===name && <Check size={20} className="text-brand"/>}
            </button>))}
        </div>
      </Modal>
    </div>
  );
}
