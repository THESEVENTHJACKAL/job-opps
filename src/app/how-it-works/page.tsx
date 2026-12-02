import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";

export const metadata = { title: "How It Works" };

export default function HowItWorksPage() {
  return (
    <InfoPage
      eyebrow="Overview"
      title="How it works"
      description="A simple flow for both sides of the marketplace, with AI assistance that never replaces human judgment."
    >
      <Card>
        <h2 className="text-lg font-semibold">For job seekers</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-coffee/80">
          <li>Create a profile with skills, experience, preferences, and a private CV.</li>
          <li>Review recommended jobs and see why each one was suggested.</li>
          <li>Apply, answer job-related questions, and track your application status.</li>
          <li>Use the assistant to improve wording or prepare for interviews.</li>
        </ol>
      </Card>
      <Card>
        <h2 className="text-lg font-semibold">For employers</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-coffee/80">
          <li>Create and verify your organization profile.</li>
          <li>Post a structured job with required and preferred criteria.</li>
          <li>Review applicants, shortlist, and update stages.</li>
          <li>Communicate through secure in-app conversations.</li>
        </ol>
      </Card>
    </InfoPage>
  );
}
