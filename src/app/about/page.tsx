import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="About"
      title="Talent meets opportunity. Intelligence makes the connection."
      description="This scaffold uses a placeholder working name and brand. Final naming, market, and job categories remain product decisions."
    >
      <Card>
        <h2 className="text-lg font-semibold">Our principles</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-coffee/80">
          <li>Explainable matching based on job-related criteria.</li>
          <li>No automated hiring, rejection, or compensation decisions.</li>
          <li>Private candidate data, controlled visibility, and audited moderation.</li>
          <li>Honest employer verification labels and no fabricated success statistics.</li>
        </ul>
      </Card>
    </InfoPage>
  );
}
