"use client";
// Reusable UI primitives. Keep these dumb: props in, events out.
import { useEffect, useRef, useState } from "react";
import { X, ChevronDown, Inbox } from "lucide-react";
import { cn, initials, statusTone, priorityTone } from "@/lib/utils";

export function Button({ variant="primary", className, ...props }) {
  const styles = {
    primary: "bg-brand text-white hover:bg-brand-dark shadow-sm",
    dark: "bg-ink text-white hover:bg-slate-800",
    ghost: "bg-white text-ink ring-1 ring-line hover:bg-slate-50",
    subtle: "bg-indigo-50 text-brand hover:bg-indigo-100",
    danger: "bg-rose-600 text-white hover:bg-rose-700",
  };
  return <button className={cn("focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50", styles[variant], className)} {...props} />;
}

export function Badge({ children, tone }) {
  return <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1", tone || "bg-slate-100 text-slate-700 ring-slate-200")}>
    <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />{children}</span>;
}
export const StatusBadge = ({ status }) => <Badge tone={statusTone[status]}>{status}</Badge>;
export const PriorityBadge = ({ priority }) => <Badge tone={priorityTone[priority]}>{priority}</Badge>;

export function Avatar({ user, size=36 }) {
  if (!user) return null;
  return <span title={user.name} aria-label={user.name}
    className="relative inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white"
    style={{ width:size, height:size, background:user.color, fontSize:size*0.36 }}>
    {initials(user.name)}
    {user.online && <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white" />}
  </span>;
}
export function AvatarStack({ users, max=4 }) {
  return <span className="flex -space-x-2">{users.slice(0,max).map(u=>(
    <span key={u.id} className="rounded-full ring-2 ring-white"><Avatar user={u} size={28} /></span>))}
    {users.length>max && <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-bold ring-2 ring-white">+{users.length-max}</span>}
  </span>;
}

export function Progress({ value, color="#4F46E5" }) {
  return <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={value} aria-valuemin="0" aria-valuemax="100">
    <div className="h-full rounded-full transition-all duration-500" style={{ width:`${Math.min(100,value)}%`, background:color }} /></div>;
}

export function Modal({ open, onClose, title, subtitle, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e)=>{ if (e.key==="Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    ref.current?.querySelector("input,select,textarea,button")?.focus();
    return ()=>document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={title}
      onMouseDown={(e)=>{ if (e.target===e.currentTarget) onClose(); }}>
      <div ref={ref} className={cn("animate-pop max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-white p-6 shadow-pop sm:rounded-3xl", wide ? "max-w-2xl" : "max-w-lg")}>
        <div className="mb-5 flex items-start justify-between gap-4">
          <div><h2 className="font-display text-xl font-bold">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}</div>
          <button onClick={onClose} aria-label="Close dialog" className="focus-ring rounded-lg p-2 text-muted hover:bg-slate-100"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Dropdown({ label, children, align="right", buttonClass }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e)=>{ if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = (e)=>{ if (e.key==="Escape") setOpen(false); };
    document.addEventListener("mousedown", close); document.addEventListener("keydown", esc);
    return ()=>{ document.removeEventListener("mousedown", close); document.removeEventListener("keydown", esc); };
  }, []);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)}
        className={cn("focus-ring inline-flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100", buttonClass)}>
        {label}<ChevronDown size={16} className={cn("transition", open && "rotate-180")} />
      </button>
      {open && <div role="menu" onClick={()=>setOpen(false)}
        className={cn("animate-pop absolute z-40 mt-2 min-w-52 rounded-2xl border border-line bg-white p-1.5 shadow-pop", align==="right" ? "right-0" : "left-0")}>
        {children}</div>}
    </div>
  );
}
export const MenuItem = ({ children, onClick, danger }) => (
  <button role="menuitem" onClick={onClick}
    className={cn("flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium hover:bg-slate-50", danger && "text-rose-600 hover:bg-rose-50")}>
    {children}</button>
);

export function Field({ label, error, children, hint }) {
  return <div><label className="label">{label}</label>{children}
    {hint && !error && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    {error && <p className="field-error" role="alert">{error}</p>}</div>;
}

export function EmptyState({ title, body, action }) {
  return <div className="flex flex-col items-center px-6 py-14 text-center">
    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-brand"><Inbox size={26} /></span>
    <h3 className="font-display text-lg font-bold">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm text-muted">{body}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>;
}

export function SkeletonRows({ rows=4 }) {
  return <div aria-label="Loading" className="space-y-3 p-5">{Array.from({length:rows}).map((_,i)=>(
    <div key={i} className="skeleton h-14" style={{ opacity: 1 - i*0.15 }} />))}</div>;
}

export function Toggle({ checked, onChange, label, description }) {
  return <div className="flex items-center justify-between gap-4 py-3">
    <div><p className="text-sm font-semibold">{label}</p>
    {description && <p className="text-sm text-muted">{description}</p>}</div>
    <button role="switch" aria-checked={checked} aria-label={label} onClick={()=>onChange(!checked)}
      className={cn("focus-ring relative h-7 w-12 shrink-0 rounded-full transition", checked ? "bg-brand" : "bg-slate-300")}>
      <span className={cn("absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all", checked ? "left-6" : "left-1")} />
    </button></div>;
}

export function Tabs({ tabs, value, onChange }) {
  return <div role="tablist" className="flex gap-1 overflow-x-auto rounded-2xl bg-slate-100 p-1">
    {tabs.map(t=>(
      <button key={t.value} role="tab" aria-selected={value===t.value} onClick={()=>onChange(t.value)}
        className={cn("focus-ring min-h-10 flex-1 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition",
          value===t.value ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink")}>{t.label}</button>
    ))}</div>;
}
