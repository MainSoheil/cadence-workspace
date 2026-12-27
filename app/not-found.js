import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <span className="mb-5 flex h-16 w-16 items-center justify-center rounded-3xl bg-indigo-50 text-brand">
        <Compass size={30} /></span>
      <p className="text-sm font-bold tracking-widest text-brand uppercase">404 · Off the beat</p>
      <h1 className="mt-2 font-display text-4xl font-bold">This page lost the rhythm.</h1>
      <p className="mt-3 max-w-md text-muted">The page you are looking for does not exist, or it moved to a new tempo.</p>
      <div className="mt-7 flex gap-3">
        <Link href="/" className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark">Back home</Link>
        <Link href="/app" className="rounded-xl bg-white px-5 py-3 text-sm font-semibold ring-1 ring-line hover:bg-slate-50">Open workspace</Link>
      </div>
    </main>
  );
}
