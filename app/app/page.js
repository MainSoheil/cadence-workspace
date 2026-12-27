"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, Flame, Gauge, ListChecks, Timer } from "lucide-react";
import { useStore } from "@/lib/store";
import { analyticsService } from "@/lib/services";
import { activity, goals } from "@/lib/data";
import { Avatar, AvatarStack, Button, Progress, SkeletonRows, StatusBadge } from "@/components/ui";
import { ThroughputChart } from "@/components/charts";
import { fmtDate } from "@/lib/utils";

export default function OverviewPage() {
  const { state, dispatch, toast, userById } = useStore();
  const [series, setSeries] = useState(null);
  useEffect(()=>{ analyticsService.summary("10w").then(setSeries); }, []);
  const open = state.issues.filter(i=>i.status!=="Done");
  const urgent = open.filter(i=>i.priority==="Urgent").length;
  const doneThisWeek = 34;
  const focus = open.filter(i=>i.assigneeId===state.session?.id).slice(0,5);
  const focusList = focus.length ? focus : open.slice(0,5);
  const kpis = [
    { icon:ListChecks, label:"Open issues", value:open.length, sub:`${urgent} urgent need attention`, tone:"bg-indigo-50 text-brand" },
    { icon:CheckCircle2, label:"Completed this week", value:doneThisWeek, sub:"+13% vs last week", tone:"bg-emerald-50 text-emerald-600" },
    { icon:Timer, label:"Median cycle time", value:"2.8d", sub:"Down from 4.6d in October", tone:"bg-sky-50 text-sky-600" },
    { icon:Gauge, label:"Sprint health", value:"86%", sub:"31 of 36 points on pace", tone:"bg-lime-100 text-lime-700" },
  ];
  return (
    <div className="animate-rise space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-muted">Tuesday · Sprint 25, day 6</p>
          <h2 className="mt-1 font-display text-3xl font-bold tracking-tight">
            Good rhythm, {state.session?.name.split(" ")[0]}.</h2>
          <p className="mt-1.5 text-muted">Here is what needs your attention across {state.projects.length} projects.</p>
        </div>
        <Link href="/app/board"><Button>Open board <ArrowRight size={16}/></Button></Link>
      </div>

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(k=>{ const Icon=k.icon; return (
          <article key={k.label} className="card p-5">
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${k.tone}`}><Icon size={21}/></span>
            <p className="mt-4 font-display text-3xl font-bold">{k.value}</p>
            <p className="mt-0.5 text-sm font-semibold">{k.label}</p>
            <p className="text-sm text-muted">{k.sub}</p>
          </article>); })}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 sm:p-6 xl:col-span-2" aria-label="Throughput">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div><h3 className="font-display text-lg font-bold">Throughput</h3>
            <p className="text-sm text-muted">Issues created vs completed, last 10 weeks</p></div>
            <Link href="/app/analytics" className="text-sm font-bold text-brand hover:underline">Full analytics →</Link>
          </div>
          {series ? <ThroughputChart data={series} /> : <SkeletonRows rows={3} />}
        </section>

        <section className="card p-5 sm:p-6" aria-label="Focus list">
          <h3 className="flex items-center gap-2 font-display text-lg font-bold">
            <Flame size={19} className="text-orange-500"/> Today’s focus</h3>
          <p className="mb-4 text-sm text-muted">Your highest-leverage work, in order.</p>
          <ul className="space-y-2">
            {focusList.map(issue=>{ const done=!!state.focus[issue.id]; return (
              <li key={issue.id}>
                <button aria-pressed={done}
                  onClick={()=>{ dispatch({type:"toggleFocus",id:issue.id});
                    if(!done) toast(`Nice — ${issue.code} checked off your focus list`); }}
                  className="focus-ring flex w-full items-start gap-3 rounded-2xl border border-line p-3.5 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40">
                  {done ? <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-500"/>
                        : <Circle size={20} className="mt-0.5 shrink-0 text-slate-300"/>}
                  <span className="min-w-0">
                    <span className={`block truncate text-sm font-semibold ${done?"text-muted line-through":""}`}>{issue.title}</span>
                    <span className="text-xs text-muted">{issue.code} · {issue.priority} · due {fmtDate(issue.due)}</span>
                  </span>
                </button></li>); })}
          </ul>
          <Link href="/app/issues" className="mt-4 inline-block text-sm font-bold text-brand hover:underline">All issues →</Link>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card overflow-hidden xl:col-span-2" aria-label="Projects">
          <div className="flex items-center justify-between p-5 pb-3 sm:px-6">
            <h3 className="font-display text-lg font-bold">Projects</h3>
            <Link href="/app/projects" className="text-sm font-bold text-brand hover:underline">View all →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="border-y border-line bg-slate-50 text-xs tracking-wide text-muted uppercase">
                <th className="px-6 py-3 font-bold">Project</th><th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Progress</th><th className="px-4 py-3 font-bold">Team</th>
                <th className="px-6 py-3 font-bold">Due</th></tr></thead>
              <tbody className="divide-y divide-line">
                {state.projects.slice(0,5).map(p=>(
                  <tr key={p.id} className="transition hover:bg-indigo-50/30">
                    <td className="px-6 py-4"><Link href={`/app/projects/${p.id}`} className="flex items-center gap-3 font-semibold hover:text-brand">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white" style={{background:p.color}}>{p.key}</span>
                      {p.name}</Link></td>
                    <td className="px-4 py-4"><StatusBadge status={p.status}/></td>
                    <td className="w-40 px-4 py-4"><div className="flex items-center gap-2">
                      <div className="flex-1"><Progress value={p.progress} color={p.color}/></div>
                      <span className="font-semibold">{p.progress}%</span></div></td>
                    <td className="px-4 py-4"><AvatarStack users={p.memberIds.map(userById).filter(Boolean)}/></td>
                    <td className="px-6 py-4 whitespace-nowrap text-muted">{fmtDate(p.due)}</td>
                  </tr>))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6">
          <section className="card p-5 sm:p-6" aria-label="Goals">
            <h3 className="mb-4 font-display text-lg font-bold">Goals</h3>
            <ul className="space-y-4">{goals.map(g=>(
              <li key={g.id}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <p className="text-sm font-semibold">{g.name}</p><span className="text-sm font-bold text-brand">{g.progress}%</span></div>
                <Progress value={g.progress}/>
                <p className="mt-1 text-xs text-muted">Owner {userById(g.ownerId)?.name} · due {fmtDate(g.due)}</p>
              </li>))}</ul>
          </section>
          <section className="card p-5 sm:p-6" aria-label="Recent activity">
            <h3 className="mb-4 font-display text-lg font-bold">Recent activity</h3>
            <ul className="space-y-3.5">{activity.map(a=>{ const u=userById(a.userId); return (
              <li key={a.id} className="flex gap-3 text-sm">
                <Avatar user={u} size={32}/>
                <p className="leading-5"><span className="font-semibold">{u?.name}</span>{" "}
                  <span className="text-slate-600">{a.text}</span>
                  <span className="block text-xs text-muted">{a.at}</span></p>
              </li>); })}</ul>
          </section>
        </div>
      </div>
    </div>
  );
}
