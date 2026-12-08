"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const publicNav = [
  { href: "/find-jobs", label: "Find jobs" },
  { href: "/for-employers", label: "For employers" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/about", label: "About" },
  { href: "/help", label: "Help" },
] as const;

export function HeaderNav({ className, ariaLabel }: { className?: string; ariaLabel: string }) {
  const pathname = usePathname();

  return (
    <nav aria-label={ariaLabel} className={className}>
      {publicNav.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative shrink-0 py-1 transition-colors",
              active ? "font-semibold text-coffee" : "text-coffee/75 hover:text-coffee",
              active &&
                "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:bg-caramel after:content-['']",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
