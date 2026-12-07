import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth/actions";
import { dashboardForRole, type UserRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/for-employers", label: "For Employers" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/about", label: "About" },
  { href: "/help", label: "Help" },
];

export interface HeaderUser {
  displayName: string;
  role: UserRole;
}

export function SiteHeader({ compact = false, user }: { compact?: boolean; user?: HeaderUser }) {
  return (
    <header className={cn("border-b border-beige bg-cream/90 backdrop-blur", !compact && "py-4")}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-3 lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-coffee">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-coffee text-cream" aria-hidden="true">
            T
          </span>
          <span className="text-sm leading-tight">
            Talent<span className="text-caramel">/</span>Opportunity
          </span>
        </Link>

        <nav aria-label="Main navigation" className="order-3 flex w-full flex-wrap gap-x-5 gap-y-2 text-sm md:order-none md:ml-6 md:w-auto">
          {nav.map((item) => (
            <Link key={item.href} href={item.href} className="text-coffee/80 hover:text-caramel">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-40 truncate text-sm text-coffee/70 sm:inline">{user.displayName}</span>
              <ButtonLink href={dashboardForRole(user.role)} variant="ghost">
                Dashboard
              </ButtonLink>
              <form action={logoutAction} className="inline-flex">
                <Button type="submit" variant="outline" size="sm">
                  Log out
                </Button>
              </form>
            </>
          ) : (
            <>
              <ButtonLink href="/login" variant="ghost">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup">Sign up</ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
