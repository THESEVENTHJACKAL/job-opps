import { InfoPage } from "@/components/layout/info-page";

export const metadata = { title: "How It Works" };

const tracks = [
  {
    audience: "For job seekers",
    title: "Build evidence, then choose",
    steps: [
      "Create a profile with skills, experience, preferences, and a private CV.",
      "Review recommended jobs and see why each one was suggested.",
      "Apply, answer job-related questions, and track your application status.",
      "Use the assistant to improve wording or prepare for interviews.",
    ],
  },
  {
    audience: "For employers",
    title: "State the need, then review",
    steps: [
      "Create and verify your organization profile.",
      "Post a structured job with required and preferred criteria.",
      "Review applicants, shortlist, and update stages.",
      "Communicate through secure in-app conversations.",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <InfoPage
      title="How it works"
      description="A simple flow for both sides of the marketplace, with AI assistance that never replaces human judgment."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {tracks.map((track) => (
          <section key={track.audience} className="surface p-6">
            <p className="eyebrow">{track.audience}</p>
            <h2 className="mt-1 text-xl leading-tight">{track.title}</h2>
            <ol className="mt-5 space-y-4">
              {track.steps.map((step, index) => (
                <li key={step} className="grid grid-cols-[2rem_1fr] gap-3 border-t border-beige pt-4">
                  <span className="tabular font-display text-lg leading-none text-caramel-ink">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm leading-relaxed text-coffee/75">{step}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>

      <div className="border-l-2 border-caramel bg-white px-5 py-4">
        <p className="font-display text-lg text-coffee">AI assists. People decide.</p>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-coffee/75">
          Suggestions are drafts for a person to review. No automated system rejects an application, ranks a person
          out, or sets compensation.
        </p>
      </div>
    </InfoPage>
  );
}
