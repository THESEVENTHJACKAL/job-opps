"use client";

import { Building2, LayoutDashboard, Search, ClipboardList, UsersRound, MessageSquare } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const nav: NavItem[] = [
  { href: "/employer/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/employer/organization", label: "Organization", icon: Building2 },
  { href: "/employer/jobs", label: "Manage Jobs", icon: ClipboardList },
  { href: "/employer/applicants", label: "Applicants", icon: UsersRound },
  { href: "/employer/candidates", label: "Candidate Search", icon: Search },
  { href: "/employer/messages", label: "Messages", icon: MessageSquare },
];

export default function EmployerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      workspace="Employer"
      title="Recruitment workspace"
      description="Post roles, review applicants, and keep every hiring decision with your team."
      nav={nav}
    >
      {children}
    </AppShell>
  );
}
