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
    { href: "/seeker/profile", label: "My profile", icon: UserRound },
    { href: "/seeker/jobs", label: "Find jobs", icon: Search },
    { href: "/seeker/applications", label: "Applications", icon: FileText },
    { href: "/seeker/messages", label: "Messages", icon: MessageSquare },
  ],
  employer: [
    { href: "/employer/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/employer/organization", label: "Organization", icon: Building2 },
    { href: "/employer/jobs", label: "Manage jobs", icon: ClipboardList },
    { href: "/employer/applicants", label: "Applicants", icon: UsersRound },
    { href: "/employer/candidates", label: "Candidate search", icon: Search },
    { href: "/employer/messages", label: "Messages", icon: MessageSquare },
  ],
  admin: [
    { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
    { href: "/admin/verifications", label: "Verifications", icon: BadgeCheck },
    { href: "/admin/moderation", label: "Reports and jobs", icon: Flag },
    { href: "/admin/users", label: "Users and orgs", icon: UsersRound },
    { href: "/admin/audit", label: "Audit logs", icon: ScrollText },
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
  const activeItem = nav.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const pageTitle = activeItem?.label ?? title;
  const isOverview = activeItem?.href.endsWith("/dashboard") ?? false;

  return (
    <div className="min-h-screen">
      <SiteHeader user={user} />
      <div className="container-page grid gap-6 py-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12 lg:py-10">
        <aside className="min-w-0 lg:sticky lg:top-10 lg:self-start">
          <div className="flex items-baseline justify-between gap-2 border-b border-coffee/10 pb-3 lg:block lg:border-b-0 lg:pb-0">
            <p className="font-display text-xl leading-tight text-coffee">{label}</p>
            <p className="eyebrow mt-1">Workspace</p>
          </div>
          <nav
            aria-label={`${label} navigation`}
            className="no-scrollbar mt-3 flex gap-1 overflow-x-auto pb-2 lg:mt-5 lg:flex-col lg:border-l lg:border-coffee/10 lg:pl-3 lg:pb-0"
          >
            {nav.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-beige/60 font-semibold text-coffee"
                      : "text-coffee/75 hover:bg-beige/30 hover:text-coffee",
                  )}
                >
                  <Icon size={16} className={active ? "text-caramel" : "text-coffee/50"} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <main id="main-content" className="min-w-0">
          <header className="border-b border-coffee/15 pb-6">
            <p className="eyebrow">{label}</p>
            <h1 className="mt-1 font-display text-3xl leading-tight tracking-tight md:text-4xl">{pageTitle}</h1>
            {isOverview && description ? (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-coffee/75 md:text-base">{description}</p>
            ) : null}
          </header>
          <div className="mt-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
