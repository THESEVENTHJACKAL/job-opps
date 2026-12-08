import Link from "next/link";
import { Button, ButtonLink } from "@/components/ui/button";
import { logoutAction } from "@/lib/auth/actions";
import { dashboardForRole, type UserRole } from "@/lib/auth/roles";
import { HeaderNav } from "./header-nav";

export interface HeaderUser {
  displayName: string;
  role: UserRole;
}

export function SiteHeader({ user }: { user?: HeaderUser }) {
  return (
    <header className="border-b border-coffee/12 bg-cream">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-coffee focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Skip to content
      </a>

      <div className="container-page flex h-16 items-center gap-5">
        <Link href="/" className="flex shrink-0 items-baseline gap-1.5 text-coffee" aria-label="Talent Opportunity home">
          <span className="grid h-8 w-8 translate-y-1.5 place-items-center rounded-md bg-coffee font-display text-lg leading-none text-cream">
            T
          </span>
          <span className="font-display text-lg tracking-tight">
            Talent<span className="text-caramel">/</span>Opportunity
          </span>
        </Link>

        <HeaderNav ariaLabel="Main navigation" className="ml-3 hidden items-center gap-5 text-sm md:flex" />

        <div className="ml-auto flex items-center gap-2">
          {user ? (
            <>
              <span className="hidden max-w-40 truncate text-sm text-coffee/75 lg:inline">{user.displayName}</span>
              <ButtonLink href={dashboardForRole(user.role)} variant="ghost" className="px-3">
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
              <ButtonLink href="/login" variant="ghost" className="px-3">
                Log in
              </ButtonLink>
              <ButtonLink href="/signup">Sign up</ButtonLink>
            </>
          )}
        </div>
      </div>

      <div className="border-t border-coffee/10 md:hidden">
        <HeaderNav
          ariaLabel="Main navigation"
          className="no-scrollbar container-page flex gap-5 overflow-x-auto py-2.5 text-sm"
        />
      </div>
    </header>
  );
}
