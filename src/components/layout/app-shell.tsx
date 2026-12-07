"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgeCheck,
  Building2,
  ClipboardList,
  FileText,
  Flag,
  LayoutDashboard,
  MessageSquare,
  ScrollText,
  Search,
  UserRound,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Workspace } from "@/lib/auth/types";
import { cn } from "@/lib/utils";
import { SiteHeader, type HeaderUser } from "./site-header";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const navByWorkspace: Record<Workspace, NavItem[]> = {
  seeker: [
    { href: "/seeker/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/seeker/profile", label: "My Profile", icon: UserRound },
    { href: "/seeker/jobs", label: "Find Jobs", icon: Search },
    { href: "/seeker/applications", label: "Applications", icon: FileText },
    { href: "/seeker/messages", label: "Messages", icon: MessageSquare },
  ],
  employer: [
    { href: "/employer/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/employer/organization", label: "Organization", icon: Building2 },
    { href: "/employer/jobs", label: "Manage Jobs", icon: ClipboardList },
    { href: "/employer/applicants", label: "Applicants", icon: UsersRound },
    { href: "/employer/candidates", label: "Candidate Search", icon: Search },
    { href: "/employer/messages", label: "Messages", icon: MessageSquare },
  ],
  admin: [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/verifications", label: "Verifications", icon: BadgeCheck },
    { href: "/admin/moderation", label: "Reports & Jobs", icon: Flag },
    { href: "/admin/users", label: "Users & Orgs", icon: UsersRound },
    { href: "/admin/audit", label: "Audit Logs", icon: ScrollText },
  ],
};

const labelByWorkspace: Record<Workspace, string> = {
  seeker: "Job seeker",
  employer: "Employer",
  admin: "Admin",
};

export function AppShell({
  workspace,
  title,
  description,
  user,
  children,
}: {
  workspace: Workspace;
  title: string;
  description?: string;
  user?: HeaderUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const nav = navByWorkspace[workspace];
  const label = labelByWorkspace[workspace];

  return (
    <div className="min-h-screen">
      <SiteHeader compact user={user} />
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[240px_1fr] lg:px-6">
        <aside className="lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-2xl bg-coffee p-4 text-cream">
            <p className="text-xs font-semibold uppercase tracking-widest text-beige/70">{label}</p>
            <p className="mt-1 text-lg font-bold">Workspace</p>
            <nav aria-label={`${label} navigation`} className="mt-4 flex flex-wrap gap-1 lg:flex-col">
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
