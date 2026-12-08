import Link from "next/link";
import {
  BadgeCheck,
  ChevronRight,
  ListChecks,
  LockKeyhole,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ButtonLink } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobCard } from "@/components/domain/job-card";
import { getOptionalSession } from "@/lib/auth/session";
import { mockJobs, seekerProfileMock } from "@/lib/mock/data";
import { scoreMatch } from "@/lib/domains/matching/scorer";

const steps = [
  {
    title: "Build the record",
    body: "Add skills, experience, and the work you want. A clear profile is the evidence everyone works from.",
  },
  {
    title: "See the fit",
    body: "Recommendations show which criteria matched, what is missing, and why. No black-box scoring.",
  },
  {
    title: "Start a conversation",
    body: "Apply, track each stage, and talk inside the platform. Every decision stays with people.",
  },
];

const trustPoints = [
  {
    icon: BadgeCheck,
    title: "Verification before visibility",
    body: "Employer evidence is reviewed before a verified label appears. The badge reflects a check, not a paid plan.",
  },
  {
    icon: UserRoundCheck,
    title: "People in control",
    body: "Matching advises. It never rejects, ranks out, or makes a hiring decision on its own.",
  },
  {
    icon: LockKeyhole,
    title: "Private by default",
    body: "CVs and documents stay private until you choose to share them with a specific employer.",
  },
];

export default async function HomePage() {
  const session = await getOptionalSession();
  const previewJob = mockJobs[0];
  const previewMatch = scoreMatch(previewJob, seekerProfileMock);
  const featured = mockJobs.slice(0, 3);
  const ringRadius = 34;
  const ringLength = 2 * Math.PI * ringRadius;
  const evidence = previewMatch.dimensions.filter((dimension) =>
    ["requiredSkills", "relevantExperience", "location"].includes(dimension.dimension),
  );

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={session ?? undefined} />

      <main id="main-content" className="flex-1">
        <section className="bg-coffee text-cream">
          <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16 lg:py-24">
            <div>
              <p className="font-display text-base text-gold">Hiring with the evidence in view</p>
              <h1 className="mt-5 max-w-[14ch] font-display text-5xl leading-[0.98] tracking-tight text-cream sm:text-6xl lg:text-7xl">
                A clearer view of who fits.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-beige">
                Structured profiles and explainable matches help people and roles find each other. Verified employers,
                private CVs, and decisions that stay human.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/signup?role=seeker" className="bg-cream text-coffee hover:bg-white">
                  Find a job
                </ButtonLink>
                <ButtonLink
                  href="/signup?role=employer"
                  variant="outline"
                  className="border-cream/35 text-cream hover:border-cream hover:bg-cream/10 hover:text-cream"
                >
                  Hire talent
                </ButtonLink>
              </div>
              <p className="mt-5 text-sm text-beige/75">Free to join. Your CV stays private until you apply.</p>
            </div>

            <div className="relative">
              <div className="absolute -left-3 -top-3 hidden h-16 w-16 border-l border-t border-gold/50 lg:block" aria-hidden="true" />
              <div className="relative rounded-xl bg-cream p-6 text-ink sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-coffee/75">Sample match · demo data</p>
                  <Badge tone="success">Verified employer</Badge>
                </div>

                <h2 className="mt-5 font-display text-2xl leading-tight text-coffee">{previewJob.title}</h2>
                <p className="mt-1 text-sm text-coffee/75">
                  {previewJob.organization} · {previewJob.locationLabel}
                </p>

                <div className="mt-6 flex items-center gap-5 border-y border-beige py-5">
                  <div className="relative grid shrink-0 place-items-center">
                    <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true">
                      <circle cx="40" cy="40" r={ringRadius} fill="none" stroke="#e8d8c5" strokeWidth="6" />
                      <circle
                        cx="40"
                        cy="40"
                        r={ringRadius}
                        fill="none"
                        stroke="#b87945"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${(previewMatch.score / 100) * ringLength} ${ringLength}`}
                      />
                    </svg>
                    <span className="tabular absolute font-display text-xl text-coffee">{previewMatch.score}%</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-xl text-coffee">Strong alignment</p>
                    <p className="mt-1 text-sm leading-relaxed text-coffee/75">
                      Matched on the criteria the employer stated, not a hidden ranking.
                    </p>
                  </div>
                </div>

                <dl className="mt-5 space-y-3 text-sm">
                  {evidence.map((dimension) => (
                    <div key={dimension.dimension} className="flex items-start justify-between gap-4">
                      <dt className="text-coffee/75">{dimension.label}</dt>
                      <dd className="max-w-[60%] text-right font-medium text-coffee">
                        {dimension.detail}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-5 border-t border-beige pt-4 text-xs leading-relaxed text-coffee/75">
                  {previewMatch.explanation.disclaimer}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-beige bg-white">
          <div className="container-page grid divide-y divide-beige sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {[
              {
                icon: BadgeCheck,
                title: "Verified employers",
                body: "Badges come from an organization review, not a paid plan.",
              },
              {
                icon: ListChecks,
                title: "Explainable matches",
                body: "Every recommendation shows the criteria behind it.",
              },
              {
                icon: LockKeyhole,
                title: "Private by default",
                body: "Your CV stays private until you choose to apply.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex gap-3 px-0 py-5 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                  <Icon size={18} className="mt-0.5 shrink-0 text-caramel" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-semibold text-coffee">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-coffee/75">{item.body}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="container-page py-16 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.4fr_0.6fr] lg:gap-16">
            <div>
              <h2 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">How it works</h2>
              <p className="mt-3 max-w-sm text-coffee/75">
                A simple flow for people and hiring teams, built around what the role actually asks for.
              </p>
            </div>
            <ol className="grid gap-8 sm:grid-cols-3 sm:gap-6">
              {steps.map((step, index) => (
                <li key={step.title} className="border-t border-coffee/20 pt-4">
                  <span className="tabular font-display text-2xl text-caramel">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-coffee/75">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-y border-beige bg-white/60">
          <div className="container-page py-16 lg:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl leading-tight tracking-tight sm:text-4xl">Roles in the index</h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-coffee/75">
                  Sample listings from the seeded demo data. Verified and unverified employers are labelled honestly.
                </p>
              </div>
              <Link
                href="/find-jobs"
                className="group inline-flex items-center gap-1 text-sm font-semibold text-coffee hover:text-caramel-ink"
              >
                Browse all roles
                <ChevronRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-7 border-t border-coffee/15">
              {featured.map((job) => (
                <JobCard key={job.id} job={job} variant="row" />
              ))}
            </div>
          </div>
        </section>

        <section className="bg-espresso text-cream">
          <div className="container-page grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-20">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-gold">
                <ShieldCheck size={17} aria-hidden="true" />
                Trust is built into the record
              </p>
              <h2 className="mt-4 font-display text-3xl leading-tight tracking-tight text-cream sm:text-4xl">
                A hiring platform should show its work.
              </h2>
              <p className="mt-4 max-w-md text-beige">
                Verification, moderation, and private documents are part of the workflow, not an afterthought added
                later.
              </p>
              <ButtonLink
                href="/about"
                variant="outline"
                className="mt-7 border-beige/35 text-cream hover:border-cream hover:bg-cream/10 hover:text-cream"
              >
                Read our principles
              </ButtonLink>
            </div>
            <div>
              {trustPoints.map((point) => {
                const Icon = point.icon;
                return (
                  <div key={point.title} className="flex gap-4 border-t border-beige/20 py-5 first:border-t-0 first:pt-0">
                    <Icon size={19} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                    <div>
                      <h3 className="text-base font-semibold text-cream">{point.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-beige">{point.body}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="container-page py-14 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-6 border-y border-coffee/15 py-10">
            <h2 className="max-w-2xl font-display text-3xl leading-tight tracking-tight sm:text-4xl">
              Your next role starts with a clearer profile.
            </h2>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/signup?role=seeker">Create a seeker account</ButtonLink>
              <ButtonLink href="/signup?role=employer" variant="outline">
                Hire talent
              </ButtonLink>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
