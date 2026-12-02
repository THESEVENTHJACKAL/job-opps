"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { SiteHeader } from "./site-header";
import { cn } from "@/lib/utils";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export function AppShell({
  workspace,
  title,
  description,
  nav,
  children,
}: {
  workspace: string;
  title: string;
  description?: string;
  nav: NavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <SiteHeader compact />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr] lg:px-6">
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-2xl bg-coffee p-4 text-cream">
            <p className="text-xs font-semibold uppercase tracking-widest text-beige/70">{workspace}</p>
            <p className="mt-1 text-lg font-bold">Workspace</p>
            <nav aria-label={`${workspace} navigation`} className="mt-4 flex flex-wrap gap-1 lg:flex-col">
              {nav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-colors",
                      active ? "bg-caramel text-white" : "text-beige hover:bg-espresso hover:text-white",
                    )}
                  >
                    <Icon size={16} aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0">
          <header className="mb-6">
            <h1 className="text-2xl font-bold md:text-3xl">{title}</h1>
            {description ? <p className="mt-2 text-sm text-coffee/70 md:text-base">{description}</p> : null}
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
