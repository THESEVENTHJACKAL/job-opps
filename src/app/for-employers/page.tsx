import { BadgeCheck, ClipboardList, UsersRound } from "lucide-react";
import { InfoPage } from "@/components/layout/info-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "For Employers" };

const benefits = [
  {
    icon: ClipboardList,
    title: "Structured job posts",
    body: "Capture required and preferred skills so candidates understand the role.",
  },
  {
    icon: UsersRound,
    title: "Relevant applicants",
    body: "Explainable matching surfaces people whose profile fits the criteria you stated.",
  },
  {
    icon: BadgeCheck,
    title: "Trust signals",
    body: "Verification, reporting, and moderation protect your brand and candidates.",
  },
];

export default function ForEmployersPage() {
  return (
    <InfoPage
      title="Hire talent with clarity"
      description="Describe your hiring need, review qualified applicants, and keep every decision with your team."
    >
      <div className="surface divide-y divide-beige overflow-hidden">
        {benefits.map((benefit, index) => {
          const Icon = benefit.icon;
          return (
            <div key={benefit.title} className="grid gap-4 p-6 sm:grid-cols-[3rem_1fr]">
              <span className="tabular font-display text-3xl leading-none text-caramel">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-coffee">
                  <Icon size={17} className="text-coffee/75" aria-hidden="true" />
                  {benefit.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-coffee/75">{benefit.body}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-coffee/15 pt-6">
        <p className="max-w-md text-sm text-coffee/75">
          Set up an organization, add verification evidence, then post roles. Candidates see which checks are complete.
        </p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/signup?role=employer">Create an employer account</ButtonLink>
          <ButtonLink href="/employer/jobs" variant="outline">
            Open employer workspace
          </ButtonLink>
        </div>
      </div>
    </InfoPage>
  );
}
