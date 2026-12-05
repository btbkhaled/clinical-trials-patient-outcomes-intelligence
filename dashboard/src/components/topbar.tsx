import Link from "next/link";
import { Search, ShieldCheck } from "lucide-react";

export function Topbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-2 text-[11px] text-muted">
          <ShieldCheck className="h-3.5 w-3.5 text-teal" strokeWidth={1.8} />
          <span className="hidden sm:inline">Research use only · no PHI · synthetic patient cohort</span>
          <span className="sm:hidden">Research use only</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip hidden md:inline-flex">Snapshot 2026-12-05</span>
          <span className="chip chip-terracotta hidden sm:inline-flex">SYNTHETIC</span>
          <Link
            href="/landscape"
            className="btn h-8 gap-1.5 px-2.5 text-[11px]"
            aria-label="Search trials in the landscape explorer"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search trials</span>
            <span className="mono hidden rounded border border-line px-1 py-0.5 text-[9px] text-muted md:inline">⌘K</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
