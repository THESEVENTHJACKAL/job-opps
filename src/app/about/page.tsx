import { InfoPage } from "@/components/layout/info-page";

export const metadata = { title: "About" };

const principles = [
  "Explainable matching based on job-related criteria.",
  "No automated hiring, rejection, or compensation decisions.",
  "Private candidate data, controlled visibility, and audited moderation.",
  "Honest employer verification labels and no fabricated success statistics.",
];

export default function AboutPage() {
  return (
    <InfoPage
      title="Talent meets opportunity. Intelligence makes the connection."
      description="This scaffold uses a placeholder working name and brand. Final naming, market, and job categories remain product decisions."
    >
      <div>
        <p className="eyebrow">Principles</p>
        <h2 className="mt-1 text-2xl leading-tight">What the platform is built to protect</h2>
      </div>

      <div className="grid gap-px overflow-hidden rounded-xl border border-beige bg-beige sm:grid-cols-2">
        {principles.map((principle, index) => (
          <div key={principle} className="bg-white p-6">
            <span className="tabular font-display text-2xl leading-none text-caramel">
              {String(index + 1).padStart(2, "0")}
            </span>
            <p className="mt-3 text-sm leading-relaxed text-coffee/80">{principle}</p>
          </div>
        ))}
      </div>
    </InfoPage>
  );
}
