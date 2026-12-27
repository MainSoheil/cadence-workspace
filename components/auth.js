"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, Sparkles } from "lucide-react";
import { Logo } from "./shell";
import { Button, Field } from "./ui";
import { authService } from "@/lib/services";
import { useStore } from "@/lib/store";

export function AuthScreen({ mode }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const { dispatch, toast } = useStore();
  const [form, setForm] = useState({ name:"", email:"", password:"" });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const set=(k,v)=>setForm(f=>({ ...f, [k]:v }));

  async function finish(promise) {
    setBusy(true);
    try {
      const { user } = await promise;
      dispatch({ type:"signIn", user });
      toast(`Welcome${isLogin?" back":" to Cadence"}, ${user.name.split(" ")[0]}`);
      router.push("/app");
    } catch (err) { setErrors({ form: err.message }); }
    finally { setBusy(false); }
  }
  function submit(e) {
    e.preventDefault();
    const errs={};
    if (!isLogin && form.name.trim().length<2) errs.name="Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email="Enter a valid email address.";
    if (form.password.length < (isLogin?6:8)) errs.password=`Password must be at least ${isLogin?6:8} characters.`;
    setErrors(errs);
    if (Object.keys(errs).length) return;
    finish(isLogin ? authService.signIn(form) : authService.register(form));
  }

  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-sidebar p-12 text-white lg:flex lg:flex-col">
        <Logo dark />
        <div className="my-auto max-w-md">
          <p className="text-sm font-bold tracking-widest text-lime-accent uppercase">Product delivery, in rhythm</p>
          <h1 className="mt-4 font-display text-5xl leading-tight font-bold">Plan the week. Ship the work. See the tempo.</h1>
          <p className="mt-5 leading-7 text-slate-300">Projects, boards, issues, goals and analytics — one calm workspace for software teams.</p>
          <div className="mt-10 space-y-3">
            {[["Sprint 25","74% delivered · on pace"],["Median cycle time","2.8 days · improving"],["Blocked work","2 items need owners"]].map(([a,b])=>(
              <div key={a} className="flex items-center justify-between rounded-2xl bg-white/5 px-5 py-4 ring-1 ring-white/10">
                <span className="font-semibold">{a}</span><span className="text-sm text-slate-300">{b}</span></div>))}
          </div>
        </div>
        <p className="text-sm text-slate-400">Demo frontend · mock authentication, no real credentials are stored.</p>
      </section>

      <section className="flex items-center justify-center bg-canvas px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h2 className="font-display text-3xl font-bold">{isLogin ? "Welcome back" : "Create your workspace"}</h2>
          <p className="mt-2 text-muted">{isLogin
            ? "Sign in to pick up the rhythm where you left it."
            : "Start free with your team. No credit card required."}</p>

          <button onClick={()=>finish(authService.signIn({ email:"soheil@cadence.dev", password:"demo-pass" }))}
            disabled={busy}
            className="focus-ring mt-7 flex min-h-13 w-full items-center justify-center gap-2 rounded-2xl bg-lime-100 px-5 py-3.5 font-bold text-lime-900 ring-1 ring-lime-200 transition hover:bg-lime-200 disabled:opacity-50">
            <Sparkles size={18}/> {busy ? "Opening demo…" : "Explore the demo as Soheil"}</button>
          <div className="my-6 flex items-center gap-3 text-xs font-bold tracking-widest text-muted uppercase">
            <span className="h-px flex-1 bg-line"/> or with email <span className="h-px flex-1 bg-line"/></div>

          <form onSubmit={submit} className="space-y-4" noValidate>
            {!isLogin && <Field label="Full name" error={errors.name}>
              <input className={`input ${errors.name?"input-error":""}`} autoComplete="name" value={form.name}
                onChange={e=>set("name",e.target.value)} placeholder="Soheil" /></Field>}
            <Field label="Email address" error={errors.email}>
              <input type="email" autoComplete="email" className={`input ${errors.email?"input-error":""}`}
                value={form.email} onChange={e=>set("email",e.target.value)} placeholder="you@company.com" /></Field>
            <Field label="Password" error={errors.password}
              hint={isLogin ? "Demo hint: any email with a 6+ character password works." : "At least 8 characters."}>
              <div className="relative">
                <input type={show?"text":"password"} autoComplete={isLogin?"current-password":"new-password"}
                  className={`input pr-12 ${errors.password?"input-error":""}`} value={form.password}
                  onChange={e=>set("password",e.target.value)} placeholder="••••••••" />
                <button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(v=>!v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-muted hover:bg-slate-100">
                  {show?<EyeOff size={18}/>:<Eye size={18}/>}</button>
              </div></Field>
            {errors.form && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">{errors.form}</p>}
            <Button type="submit" disabled={busy} className="w-full">
              {busy ? "Please wait…" : isLogin ? "Sign in" : "Create account"} <ArrowRight size={17}/></Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted">
            {isLogin ? <>New to Cadence? <Link href="/register" className="font-bold text-brand hover:underline">Create an account</Link></>
              : <>Already have an account? <Link href="/login" className="font-bold text-brand hover:underline">Sign in</Link></>}
          </p>
        </div>
      </section>
    </main>
  );
}
