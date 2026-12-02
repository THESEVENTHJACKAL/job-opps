"use client";

import { LayoutDashboard, BadgeCheck, Flag, ScrollText, UsersRound } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const nav: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/verifications", label: "Verifications", icon: BadgeCheck },
  { href: "/admin/moderation", label: "Reports & Jobs", icon: Flag },
  { href: "/admin/users", label: "Users & Orgs", icon: UsersRound },
  { href: "/admin/audit", label: "Audit Logs", icon: ScrollText },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      workspace="Admin"
      title="Operations workspace"
      description="Verification review, moderation, reports, and auditable enforcement actions."
      nav={nav}
    >
      {children}
    </AppShell>
  );
}
