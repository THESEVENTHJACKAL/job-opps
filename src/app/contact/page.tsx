import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <InfoPage eyebrow="Contact" title="Contact the platform team" description="Support channels are not staffed in this scaffold.">
      <Card>
        <p className="text-sm text-coffee/75">
          Before launch, publish monitored support email addresses, a report-a-job path, and an appeal process for moderation decisions.
          Do not publish an address nobody is assigned to monitor.
        </p>
      </Card>
    </InfoPage>
  );
}
