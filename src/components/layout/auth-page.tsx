import type { LucideIcon } from "lucide-react";
import { SiteHeader } from "./site-header";
import { getOptionalSession } from "@/lib/auth/session";

export interface AuthPoint {
  title: string;
  body: string;
  icon: LucideIcon;
}

export async function AuthPage({
  eyebrow,
  title,
  description,
  points,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  points: AuthPoint[];
  children: React.ReactNode;
}) {
  const session = await getOptionalSession();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <SiteHeader user={session ?? undefined} />

      <main id="main-content" className="flex-1">
        <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[0.92fr_1.08fr]">
          <section className="relative flex flex-col justify-between gap-10 overflow-hidden bg-espresso px-6 py-10 text-cream sm:px-10 lg:px-12 lg:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 -top-28 h-80 w-80 rounded-full border border-beige/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full border border-gold/20"
            />

            <div className="relative">
              <p className="font-display text-sm text-gold">{eyebrow}</p>
              <h1 className="mt-4 max-w-md font-display text-4xl leading-[1.02] tracking-tight text-cream sm:text-5xl">
                {title}
              </h1>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-beige">{description}</p>
            </div>

            <ul className="relative hidden gap-5 lg:grid">
              {points.map((point) => {
                const Icon = point.icon;
                return (
                  <li key={point.title} className="flex gap-3 border-t border-beige/20 pt-4">
                    <Icon size={17} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-cream">{point.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-beige/80">{point.body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="relative text-xs text-beige/60">Trust is built into the record, not added after.</p>
          </section>

          <section className="flex items-center px-5 py-12 sm:px-8 lg:px-16">
            <div className="mx-auto w-full max-w-md">{children}</div>
          </section>
        </div>
      </main>
    </div>
  );
}
