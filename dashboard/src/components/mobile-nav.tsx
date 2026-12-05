"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Calculator, FileText, Network, Tags } from "lucide-react";

import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Home", icon: Network },
  { href: "/endpoints", label: "Endpoints", icon: Tags },
  { href: "/trajectories", label: "Trajectories", icon: Activity },
  { href: "/responder", label: "Responder", icon: Calculator },
  { href: "/methods", label: "Methods", icon: FileText },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto flex max-w-md items-stretch justify-between">
        {items.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 px-1 py-2.5 text-[10px] text-muted",
                active && "text-teal",
              )}
              aria-current={active ? "page" : undefined}
            >
              <Icon className="h-4 w-4" strokeWidth={active ? 2.1 : 1.7} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
