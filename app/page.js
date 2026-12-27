import Link from "next/link";
import { ArrowRight, BarChart3, BellRing, CalendarRange, Command, GitPullRequestArrow,
  KanbanSquare, ShieldCheck, Sparkles, Target, Users, Zap } from "lucide-react";
import { Logo } from "@/components/shell";
import { Pricing, Faq } from "@/components/landing";

const features = [
  { icon: KanbanSquare, title: "Boards that move", body: "Drag work from backlog to done with WIP-aware columns, priorities and owners on every card." },
  { icon: Target, title: "Goals with a pulse", body: "Company goals roll up from project progress automatically — no status-meeting archaeology." },
  { icon: BarChart3, title: "Analytics without exports", body: "Throughput, cycle time and capacity, live from the work itself. CSV when you need it." },
  { icon: Command, title: "Keyboard-first", body: "Cmd+K jumps to any project, issue or person. Create, assign and close without the mouse." },
  { icon: BellRing, title: "Signal, not noise", body: "Mentions, assignments and health changes — grouped, readable, and easy to clear." },
  { icon: ShieldCheck, title: "Roles & audit", body: "Admins, members and guests with clear permissions and a full activity trail." },
];

function ProductPreview() {
  const cols = [
    { name:"Backlog", tone:"bg-slate-200", cards:[["CAD-121","Saved filters","Medium"],["API-118","Webhook retries","High"]] },
    { name:"In progress", tone:"bg-indigo-400", cards:[["CAD-101","Touch drag-and-drop","Urgent"],["DSN-116","Focus trap in modals","High"],["AI-114","Duplicate detection","Medium"]] },
    { name:"In review", tone:"bg-amber-400", cards:[["LUX-109","RTL layout audit","High"]] },
    { name:"Done", tone:"bg-emerald-400", cards:[["API-106","Rate-limit headers","Done"],["CAD-098","Command palette","Done"]] },
  ];
  return (
    <div className="animate-rise overflow-hidden rounded-[28px] border border-line bg-white shadow-pop" aria-label="Cadence board preview">
      <div className="flex items-center gap-2 border-b border-line px-5 py-3.5">
        <span className="h-3 w-3 rounded-full bg-rose-400"/><span className="h-3 w-3 rounded-full bg-amber-400"/><span className="h-3 w-3 rounded-full bg-emerald-400"/>
        <span className="ml-3 rounded-lg bg-canvas px-3 py-1 text-xs font-medium text-muted">cadence.app/app/board</span>
        <span className="ml-auto hidden rounded-full bg-lime-100 px-2.5 py-1 text-xs font-bold text-lime-800 sm:block">Sprint 25 · 74%</span>
      </div>
      <div className="grid grid-cols-2 gap-3 bg-canvas p-4 lg:grid-cols-4">
        {cols.map(col=>(
          <div key={col.name} className="rounded-2xl bg-white/70 p-2.5 ring-1 ring-line">
            <p className="flex items-center gap-2 px-1.5 py-1 text-xs font-bold tracking-wide uppercase">
              <span className={`h-2 w-2 rounded-full ${col.tone}`}/>{col.name}
              <span className="ml-auto text-muted">{col.cards.length}</span></p>
            <div className="space-y-2">
              {col.cards.map(([code,title,p])=>(
                <div key={code} className="rounded-xl border border-line bg-white p-3 shadow-sm">
                  <p className="text-[11px] font-bold text-muted">{code}</p>
                  <p className="mt-0.5 text-[13px] leading-5 font-semibold">{title}</p>
                  <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    p==="Urgent"?"bg-rose-50 text-rose-700":p==="High"?"bg-amber-50 text-amber-700":
                    p==="Done"?"bg-emerald-50 text-emerald-700":"bg-sky-50 text-sky-700"}`}>{p}</span>
                </div>))}
            </div>
          </div>))}
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-canvas">
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center gap-6 px-5 lg:px-8">
          <Logo />
          <nav aria-label="Marketing" className="ml-4 hidden items-center gap-7 text-sm font-semibold text-muted lg:flex">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#workflow" className="hover:text-ink">Workflow</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/login" className="rounded-xl px-4 py-2.5 text-sm font-bold hover:bg-white">Sign in</Link>
            <Link href="/register" className="rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800">Get started</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-7xl px-5 pt-16 pb-14 lg:px-8 lg:pt-24">
          <div aria-hidden="true" className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute top-64 -left-24 h-72 w-72 rounded-full bg-lime-200/50 blur-3xl" />
          <div className="relative mx-auto max-w-3xl text-center">
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold ring-1 ring-line">
              <Sparkles size={14} className="text-brand" /> New · Smart triage for busy backlogs</p>
            <h1 className="mt-6 font-display text-5xl leading-[1.04] font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">
              Keep your product team in <span className="text-brand">rhythm</span>.</h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted">
              Cadence unifies projects, boards, issues, goals and analytics in one calm workspace —
              so software teams spend less time reporting work and more time shipping it.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register" className="inline-flex min-h-13 items-center gap-2 rounded-2xl bg-brand px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-brand-dark">
                Start free <ArrowRight size={18} /></Link>
              <Link href="/login" className="inline-flex min-h-13 items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold ring-1 ring-line transition hover:ring-indigo-200">
                <Zap size={18} className="text-brand" /> Open the live demo</Link>
            </div>
            <p className="mt-4 text-sm text-muted">Free for teams up to 5 · No credit card · Demo workspace included</p>
          </div>
          <div className="relative mx-auto mt-14 max-w-6xl"><ProductPreview /></div>
          <div className="mx-auto mt-12 flex max-w-4xl flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm font-bold tracking-wide text-slate-400">
            <span>NORTHWIND</span><span>HELIX LABS</span><span>ATLAS&CO</span><span>FERN</span><span>ORBITAL</span><span>KITE</span>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold tracking-widest text-brand uppercase">Why Cadence</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">Everything delivery needs. Nothing it doesn’t.</h2>
            <p className="mt-4 text-lg text-muted">One workspace from first idea to shipped release, designed to stay fast and legible as the team grows.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(f=>{ const Icon=f.icon; return (
              <article key={f.title} className="card p-6 transition hover:-translate-y-0.5 hover:shadow-pop">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-brand"><Icon size={23} /></span>
                <h3 className="mt-5 font-display text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{f.body}</p>
              </article>); })}
          </div>
        </section>

        <section id="workflow" className="scroll-mt-24 bg-sidebar py-16 text-white">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-sm font-bold tracking-widest text-lime-accent uppercase">The weekly rhythm</p>
              <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">Plan Monday. Ship Friday. Repeat.</h2>
              <p className="mt-4 leading-7 text-slate-300">Cadence is built around a simple cadence: pick the week’s outcomes, move work across the board, and let analytics tell you if the tempo is sustainable.</p>
              <Link href="/register" className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-lime-accent px-6 py-3.5 font-bold text-ink hover:brightness-105">
                Create your workspace <ArrowRight size={18} /></Link>
            </div>
            <ol className="space-y-4">
              {[
                [CalendarRange,"Plan","Goals and projects set the tempo for the sprint."],
                [GitPullRequestArrow,"Build","Issues move across the board with owners and due dates."],
                [Users,"Review","Guests and stakeholders comment in context, not in threads."],
                [BarChart3,"Learn","Cycle time and throughput show what to adjust next week."],
              ].map(([Icon,title,body],i)=>(
                <li key={title} className="flex gap-4 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-lime-accent"><Icon size={21}/></span>
                  <div><p className="font-display font-bold"><span className="mr-2 text-slate-400">0{i+1}</span>{title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">{body}</p></div>
                </li>))}
            </ol>
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-sm font-bold tracking-widest text-brand uppercase">Pricing</p>
            <h2 className="mt-3 font-display text-4xl font-bold tracking-tight">Priced per builder, not per seat-warmer.</h2>
          </div>
          <Pricing />
        </section>

        <section id="faq" className="mx-auto max-w-3xl scroll-mt-24 px-5 pb-20">
          <h2 className="mb-8 text-center font-display text-4xl font-bold tracking-tight">Questions, answered</h2>
          <Faq />
        </section>

        <section className="mx-auto max-w-7xl px-5 pb-20 lg:px-8">
          <div className="rounded-[32px] bg-brand px-6 py-14 text-center text-white shadow-pop sm:px-12">
            <h2 className="mx-auto max-w-2xl font-display text-4xl font-bold tracking-tight">Your next release deserves a better rhythm.</h2>
            <p className="mx-auto mt-4 max-w-xl text-indigo-100">Open the demo workspace, drag a card, and feel how calm delivery can be.</p>
            <Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 font-bold text-brand hover:bg-indigo-50">
              Open the demo <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-5 py-10 lg:px-8">
          <Logo />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <a href="#faq" className="hover:text-ink">FAQ</a>
            <Link href="/login" className="hover:text-ink">Sign in</Link>
          </nav>
          <p className="ml-auto text-sm text-muted">© 2026 Cadence Labs · Frontend demo with mock data</p>
        </div>
      </footer>
    </div>
  );
}
