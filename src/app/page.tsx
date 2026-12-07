import Link from "next/link";
import { ArrowRight, BadgeCheck, MessageSquareText, Search, ShieldCheck, Sparkles, UserRoundCheck } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ButtonLink } from "@/components/ui/button";
import { JobCard } from "@/components/domain/job-card";
import { getOptionalSession } from "@/lib/auth/session";
import { mockJobs } from "@/lib/mock/data";

const steps = [
  { icon: UserRoundCheck, title: "Create a profile", body: "Show the skills, experience, and preferences that matter for the role you want." },
  { icon: Search, title: "Get matched", body: "See explainable recommendations based on job-related criteria, not guesswork." },
  { icon: MessageSquareText, title: "Connect", body: "Apply, track progress, and communicate securely inside the platform." },
];

export default async function HomePage() {
  const session = await getOptionalSession();
  const featured = mockJobs.filter((job) => job.verified).slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={session ?? undefined} />

      <main className="flex-1">
        <section className="bg-coffee text-cream">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 lg:grid-cols-2 lg:items-center lg:px-6 lg:py-24">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">Trusted recruitment, made clearer</p>
              <h1 className="mt-4 text-4xl font-bold leading-tight text-cream md:text-6xl">
                Connecting Talent with Opportunity.
              </h1>
              <p className="mt-6 max-w-xl text-lg text-beige">
                Structured profiles, relevant matching, and verified employers help the right people find each other faster.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/signup?role=seeker">
                  Find a Job <ArrowRight size={16} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="/signup?role=employer" variant="outline" className="border-beige/50 text-cream hover:text-gold">
                  Hire Talent
                </ButtonLink>
              </div>
            </div>

            <div className="rounded-3xl border border-beige/20 bg-espresso/50 p-6">
              <p className="flex items-center gap-2 text-sm font-semibold text-gold">
                <Sparkles size={16} aria-hidden="true" /> Intelligence with guardrails
              </p>
              <p className="mt-3 text-sm text-beige">
                The assistant helps you write, understand, and prepare. People stay in control of every hiring decision.
              </p>
              <ul className="mt-5 space-y-3 text-sm">
                <li className="flex items-center gap-2"><BadgeCheck size={16} className="text-gold" aria-hidden="true" /> Verified employer badges</li>
                <li className="flex items-center gap-2"><BadgeCheck size={16} className="text-gold" aria-hidden="true" /> Explainable match reasons</li>
                <li className="flex items-center gap-2"><BadgeCheck size={16} className="text-gold" aria-hidden="true" /> Private CVs by default</li>
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
          <h2 className="text-2xl font-bold md:text-3xl">How it works</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="surface p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-caramel/15 text-caramel" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-coffee/50">Step {index + 1}</p>
                  <h3 className="mt-1 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-sm text-coffee/70">{step.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-beige/40 py-16">
          <div className="mx-auto max-w-7xl px-4 lg:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold md:text-3xl">Featured verified opportunities</h2>
                <p className="mt-2 text-sm text-coffee/70">Sample listings from the seeded demo data. No fabricated statistics.</p>
              </div>
              <Link href="/find-jobs" className="text-sm font-semibold text-caramel hover:underline">
                Browse all jobs →
              </Link>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {featured.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 lg:px-6">
          <div className="surface flex flex-wrap items-center gap-5 p-8">
            <ShieldCheck size={32} className="text-caramel" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">Trust is a product feature</h2>
              <p className="mt-2 text-sm text-coffee/70">
                Employer verification, reporting, moderation, private documents, and clear privacy controls are built in from the start.
              </p>
            </div>
            <ButtonLink href="/about" variant="outline">Learn more</ButtonLink>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
