"use client";

import { FileText, LayoutDashboard, MessageSquare, Search, UserRound } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";

const nav: NavItem[] = [
  { href: "/seeker/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/seeker/profile", label: "My Profile", icon: UserRound },
  { href: "/seeker/jobs", label: "Find Jobs", icon: Search },
  { href: "/seeker/applications", label: "Applications", icon: FileText },
  { href: "/seeker/messages", label: "Messages", icon: MessageSquare },
];

export default function SeekerLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      workspace="Job seeker"
      title="Your career workspace"
      description="Profile completeness, explainable matches, and application progress in one place."
      nav={nav}
    >
      {children}
    </AppShell>
  );
}
