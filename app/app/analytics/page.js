"use client";
import { useEffect, useMemo, useState } from "react";
import { Download, Gauge, Timer, TrendingUp, Users } from "lucide-react";
import { useStore } from "@/lib/store";
import { analyticsService } from "@/lib/services";
import { Avatar, Button, Progress, SkeletonRows, Tabs } from "@/components/ui";
import { CycleChart, ProjectBars, StatusDonut, ThroughputChart } from "@/components/charts";

export default function AnalyticsPage() {
  const { state, toast } = useStore();
  const [range, setRange] = useState("10w");
  const [series, setSeries] = useState(null);
  useEffect(()=>{ setSeries(null); analyticsService.summary(range).then(setSeries); }, [range]);

  const statusData = useMemo(()=>["Backlog","In progress","In review","Done"].map(name=>({
    name, value: state.issues.filter(i=>i.status===name).length })), [state.issues]);
  const projectData = state.projects.map(p=>({ name:p.name, progress:p.progress, color:p.color }));
  const totals = series ? {
    done: series.reduce((s,w)=>s+w.done,0),
    created: series.reduce((s,w)=>s+w.created,0),
    cycle: (series.reduce((s,w)=>s+w.cycle,0)/series.length).toFixed(1),
  } : null;
  const capacity = state.users.map(u=>({
    user:u, assigned: state.issues.filter(i=>i.assigneeId===u.id && i.status!=="Done")
      .reduce((s,i)=>s+i.points,0),
  })).sort((a,b)=>b.assigned-a.assigned);

  function exportCsv() {
    const rows = [["week","completed","created","median_cycle_days"],
      ...(series||[]).map(w=>[w.week,w.done,w.created,w.cycle])];
    const csv = rows.map(r=>r.join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type:"text/csv" }));
    const a = document.createElement("a");
    a.href = url; a.download = `cadence-analytics-${range}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast("Analytics CSV downloaded");
  }

  return (
    <div className="animate-rise space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-bold tracking-tight">Analytics</h2>
        <p className="mt-1.5 text-muted">Is the tempo sustainable? Throughput, cycle time and capacity say so.</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs value={range} onChange={setRange} tabs={[
            {value:"4w",label:"4 weeks"},{value:"6w",label:"6 weeks"},{value:"10w",label:"10 weeks"}]}/>
          <Button variant="ghost" onClick={exportCsv} disabled={!series}><Download size={16}/> Export CSV</Button>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Analytics summary">
        {[
          { icon:TrendingUp, label:"Completed", value:totals?totals.done:"—", sub:`in the last ${range.replace("w"," weeks")}`, tone:"bg-indigo-50 text-brand" },
          { icon:Gauge, label:"Net flow", value:totals?`+${totals.done-totals.created}`:"—", sub:"completed minus created", tone:"bg-emerald-50 text-emerald-600" },
          { icon:Timer, label:"Avg cycle time", value:totals?`${totals.cycle}d`:"—", sub:"median, start to done", tone:"bg-sky-50 text-sky-600" },
          { icon:Users, label:"Active contributors", value:capacity.filter(c=>c.assigned>0).length, sub:"with open assigned work", tone:"bg-lime-100 text-lime-700" },
        ].map(k=>{ const Icon=k.icon; return (
          <article key={k.label} className="card p-5">
            <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${k.tone}`}><Icon size={21}/></span>
            <p className="mt-4 font-display text-3xl font-bold">{k.value}</p>
            <p className="mt-0.5 text-sm font-semibold">{k.label}</p>
            <p className="text-sm text-muted">{k.sub}</p></article>); })}
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="card p-5 sm:p-6 xl:col-span-2" aria-label="Throughput chart">
          <h3 className="font-display text-lg font-bold">Throughput</h3>
          <p className="mb-4 text-sm text-muted">Completed vs created issues per week</p>
          {series ? <ThroughputChart data={series}/> : <SkeletonRows rows={3}/>}
        </section>
        <section className="card p-5 sm:p-6" aria-label="Issue status distribution">
          <h3 className="font-display text-lg font-bold">Work by status</h3>
          <p className="mb-2 text-sm text-muted">All {state.issues.length} issues right now</p>
          <StatusDonut data={statusData}/>
        </section>
        <section className="card p-5 sm:p-6" aria-label="Cycle time chart">
          <h3 className="font-display text-lg font-bold">Cycle time</h3>
          <p className="mb-4 text-sm text-muted">Median days from start to done — lower is healthier</p>
          {series ? <CycleChart data={series}/> : <SkeletonRows rows={3}/>}
        </section>
        <section className="card p-5 sm:p-6 xl:col-span-2" aria-label="Project progress chart">
          <h3 className="font-display text-lg font-bold">Project progress</h3>
          <p className="mb-4 text-sm text-muted">Completion across active initiatives</p>
          <ProjectBars data={projectData}/>
        </section>
      </div>

      <section className="card p-5 sm:p-6" aria-label="Team capacity">
        <h3 className="font-display text-lg font-bold">Team capacity</h3>
        <p className="mb-5 text-sm text-muted">Open assigned points against each person’s weekly capacity. Over 100% needs a conversation, not heroics.</p>
        <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          {capacity.map(({user,assigned})=>{ const pct=Math.round(assigned/user.capacity*100); return (
            <li key={user.id} className="flex items-center gap-3">
              <Avatar user={user} size={36}/>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
                  <span className="truncate font-semibold">{user.name}</span>
                  <span className={pct>100?"font-bold text-rose-600":"text-muted"}>{assigned}/{user.capacity} pts · {pct}%</span></div>
                <Progress value={Math.min(100,pct)} color={pct>100?"#E11D48":pct>75?"#F59E0B":"#4F46E5"}/>
              </div></li>); })}
        </ul>
      </section>
    </div>
  );
}
