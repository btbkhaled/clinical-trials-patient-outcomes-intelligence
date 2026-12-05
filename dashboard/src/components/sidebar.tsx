"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BookOpen,
  Brain,
  Calculator,
  ClipboardCheck,
  LayoutDashboard,
  LineChart,
  Network,
  SlidersHorizontal,
  Tags,
  Waves,
} from "lucide-react";

import { cn } from "@/lib/utils";

const groups = [
  {
    label: "Evidence",
    items: [
      { href: "/", label: "Overview", icon: LayoutDashboard },
      { href: "/landscape", label: "Trial Landscape", icon: Network },
      { href: "/design", label: "Study Design", icon: SlidersHorizontal },
      { href: "/endpoints", label: "Endpoints", icon: Tags },
      { href: "/reporting", label: "Reporting Quality", icon: ClipboardCheck },
    ],
  },
  {
    label: "Patients",
    items: [
      { href: "/proms", label: "PROMs & ePROs", icon: Activity },
      { href: "/trajectories", label: "Trajectories", icon: LineChart },
      { href: "/missing", label: "Missing Data", icon: Waves },
      { href: "/models", label: "Models & Prediction", icon: Brain },
      { href: "/responder", label: "Responder Lab", icon: Calculator },
    ],
  },
  {
    label: "Methods",
    items: [{ href: "/methods", label: "Methods & Limits", icon: BookOpen }],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-line bg-white/55 backdrop-blur-sm lg:flex lg:flex-col">
      <div className="px-5 pb-5 pt-6">
        <Link href="/" className="group block">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-ink text-[11px] font-semibold text-white">
              CE
            </span>
            <div>
              <div className="text-[13px] font-semibold leading-tight tracking-tight text-ink">
                Clinical Evidence
                <span className="block font-normal text-muted">Studio · 04</span>
              </div>
            </div>
          </div>
        </Link>
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Trials, endpoints and patient-reported outcomes. Research use only.
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-6 scroll-thin" aria-label="Primary">
        {groups.map((group) => (
          <div key={group.label} className="mb-5">
            <div className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted/80">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn("nav-link")}
                    data-active={active}
                    aria-current={active ? "page" : undefined}
                  >
                    <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-4">
        <div className="rounded-lg border border-line bg-paper/70 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">Snapshot</div>
          <div className="mono mt-1 text-xs text-ink">2026-12-05</div>
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="chip chip-teal">REAL</span>
            <span className="chip chip-terracotta">SYNTHETIC</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
