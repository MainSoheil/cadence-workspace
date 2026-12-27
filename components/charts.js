"use client";
// Chart wrappers (Recharts). Isolated here so pages stay readable and the
// chart library can be swapped without touching feature code.
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

const axis = { fontSize: 12, fill: "#667085" };
const tip = { borderRadius: 12, border: "1px solid #E4E7EC", fontSize: 13, boxShadow: "0 8px 24px -12px rgba(16,24,40,.25)" };

export function ThroughputChart({ data, height=280 }) {
  return <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data} margin={{ top:8, right:8, left:-18, bottom:0 }}>
      <defs><linearGradient id="doneFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.32} /><stop offset="100%" stopColor="#4F46E5" stopOpacity={0.02} />
      </linearGradient></defs>
      <CartesianGrid stroke="#EEF1F5" vertical={false} />
      <XAxis dataKey="week" tick={axis} axisLine={false} tickLine={false} />
      <YAxis tick={axis} axisLine={false} tickLine={false} />
      <Tooltip contentStyle={tip} /><Legend wrapperStyle={{ fontSize:13 }} />
      <Area type="monotone" dataKey="done" name="Completed" stroke="#4F46E5" strokeWidth={2.5} fill="url(#doneFill)" animationDuration={600} />
      <Area type="monotone" dataKey="created" name="Created" stroke="#A6E22E" strokeWidth={2.5} fill="transparent" animationDuration={600} />
    </AreaChart></ResponsiveContainer>;
}

export function CycleChart({ data, height=240 }) {
  return <ResponsiveContainer width="100%" height={height}>
    <LineChart data={data} margin={{ top:8, right:8, left:-18, bottom:0 }}>
      <CartesianGrid stroke="#EEF1F5" vertical={false} />
      <XAxis dataKey="week" tick={axis} axisLine={false} tickLine={false} />
      <YAxis tick={axis} axisLine={false} tickLine={false} unit="d" domain={[0, "auto"]} />
      <Tooltip contentStyle={tip} formatter={(v)=>[`${v} days`, "Median cycle time"]} />
      <Line type="monotone" dataKey="cycle" stroke="#0E9F8A" strokeWidth={2.5} dot={{ r:3 }} />
    </LineChart></ResponsiveContainer>;
}

export function StatusDonut({ data, height=240 }) {
  const colors = { "Backlog":"#94A3B8", "In progress":"#4F46E5", "In review":"#F59E0B", "Done":"#10B981" };
  return <ResponsiveContainer width="100%" height={height}>
    <PieChart>
      <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3} strokeWidth={0}>
        {data.map(d=><Cell key={d.name} fill={colors[d.name] || "#CBD5E1"} />)}
      </Pie>
      <Tooltip contentStyle={tip} /><Legend wrapperStyle={{ fontSize:13 }} />
    </PieChart></ResponsiveContainer>;
}

export function ProjectBars({ data, height=260 }) {
  return <ResponsiveContainer width="100%" height={height}>
    <BarChart data={data} layout="vertical" margin={{ top:4, right:16, left:8, bottom:0 }}>
      <CartesianGrid stroke="#EEF1F5" horizontal={false} />
      <XAxis type="number" domain={[0,100]} tick={axis} axisLine={false} tickLine={false} unit="%" />
      <YAxis type="category" dataKey="name" width={118} tick={{ ...axis, fill:"#344054" }} axisLine={false} tickLine={false} />
      <Tooltip contentStyle={tip} formatter={(v)=>[`${v}%`, "Progress"]} />
      <Bar dataKey="progress" radius={[0,8,8,0]} barSize={16}>
        {data.map(d=><Cell key={d.name} fill={d.color} />)}
      </Bar>
    </BarChart></ResponsiveContainer>;
}
