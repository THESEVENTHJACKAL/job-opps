import { InfoPage } from "@/components/layout/info-page";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BadgeCheck, ClipboardList, UsersRound } from "lucide-react";

export const metadata = { title: "For Employers" };

const benefits = [
  { icon: ClipboardList, title: "Structured job posts", body: "Capture required and preferred skills so candidates understand the role." },
  { icon: UsersRound, title: "Relevant applicants", body: "Explainable matching surfaces people whose profile fits the criteria you stated." },
  { icon: BadgeCheck, title: "Trust signals", body: "Verification, reporting, and moderation protect your brand and candidates." },
];

export default function ForEmployersPage() {
  return (
    <InfoPage
      eyebrow="Employers"
      title="Hire talent with clarity"
      description="Describe your hiring need, review qualified applicants, and keep every decision with your team."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {benefits.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <Card key={benefit.title}>
              <Icon className="text-caramel" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold">{benefit.title}</h2>
              <p className="mt-2 text-sm text-coffee/70">{benefit.body}</p>
            </Card>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/employer/jobs">Open employer workspace</ButtonLink>
        <ButtonLink href="/signup?role=employer" variant="outline">Create an employer account</ButtonLink>
      </div>
    </InfoPage>
  );
}
