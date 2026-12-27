"use client";
import { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pricing() {
  const [yearly, setYearly] = useState(true);
  const plans = [
    { name:"Starter", monthly:0, blurb:"For small teams finding their rhythm.", features:["Up to 5 members","3 projects","Board & issue tracking","Community support"] },
    { name:"Growth", monthly:12, blurb:"For product teams shipping every week.", features:["Unlimited projects","Analytics & goals","Guest reviewers","Priority support"], featured:true },
    { name:"Scale", monthly:29, blurb:"For organisations with many teams.", features:["SSO / SAML","Audit log & API access","Custom roles","Dedicated success manager"] },
  ];
  return <div>
    <div className="mb-8 flex items-center justify-center gap-3 text-sm font-semibold">
      <span className={!yearly?"text-ink":"text-muted"}>Monthly</span>
      <button role="switch" aria-checked={yearly} aria-label="Yearly billing" onClick={()=>setYearly(v=>!v)}
        className={cn("relative h-7 w-12 rounded-full transition", yearly?"bg-brand":"bg-slate-300")}>
        <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", yearly?"left-6":"left-1")} /></button>
      <span className={yearly?"text-ink":"text-muted"}>Yearly <span className="ml-1 rounded-full bg-lime-100 px-2 py-0.5 text-xs font-bold text-lime-800">−20%</span></span>
    </div>
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map(p=>{ const price = yearly ? Math.round(p.monthly*0.8) : p.monthly; return (
        <article key={p.name} className={cn("rounded-3xl border p-7", p.featured
          ? "border-brand bg-sidebar text-white shadow-pop md:-translate-y-2" : "border-line bg-white shadow-card")}>
          {p.featured && <p className="mb-3 inline-block rounded-full bg-lime-accent px-2.5 py-1 text-xs font-bold text-ink">Most popular</p>}
          <h3 className="font-display text-xl font-bold">{p.name}</h3>
          <p className={cn("mt-1.5 text-sm", p.featured?"text-slate-300":"text-muted")}>{p.blurb}</p>
          <p className="mt-5"><span className="font-display text-5xl font-bold">${price}</span>
            <span className={p.featured?"text-slate-300":"text-muted"}> / user / month</span></p>
          <ul className="mt-6 space-y-2.5 text-sm">
            {p.features.map(f=><li key={f} className="flex gap-2.5"><Check size={17} className={p.featured?"text-lime-accent":"text-brand"} />{f}</li>)}
          </ul>
          <Link href="/register" className={cn("mt-7 flex min-h-12 items-center justify-center rounded-xl text-sm font-bold transition",
            p.featured ? "bg-lime-accent text-ink hover:brightness-105" : "bg-ink text-white hover:bg-slate-800")}>
            {p.monthly===0 ? "Start free" : `Start ${p.name} trial`}</Link>
        </article>); })}
    </div>
  </div>;
}

export function Faq() {
  const items = [
    ["Is Cadence a replacement for our issue tracker?", "Yes — Cadence combines projects, boards, issues, goals and analytics so teams stop stitching three tools together. Importers for common trackers are on the roadmap."],
    ["Can guests and clients follow progress?", "Growth and Scale plans include guest reviewers who can comment and follow milestones without a paid seat."],
    ["How does pricing work?", "Per active member, billed monthly or yearly. Guests are free, and you only pay for people who create or edit work."],
    ["Is our data exportable?", "Always. Issues, projects and reports export to CSV, and Scale plans include full API access."],
    ["Do you offer a free trial?", "Every paid plan starts with a 14-day trial, no card required. The Starter plan is free forever."],
  ];
  const [open, setOpen] = useState(0);
  return <div className="divide-y divide-line rounded-3xl border border-line bg-white">
    {items.map(([q,a],i)=>(
      <div key={q}>
        <button aria-expanded={open===i} onClick={()=>setOpen(open===i?-1:i)}
          className="focus-ring flex min-h-14 w-full items-center justify-between gap-4 px-6 py-4 text-left font-semibold">
          {q}<ChevronDown size={19} className={cn("shrink-0 text-muted transition", open===i && "rotate-180")} /></button>
        {open===i && <p className="animate-rise px-6 pb-5 text-sm leading-6 text-muted">{a}</p>}
      </div>))}
  </div>;
}
