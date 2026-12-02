import { ApplicationListPanel } from "@/components/domain/application-list-panel";
import { Card, CardHeader } from "@/components/ui/card";

export const metadata = { title: "My Applications" };

export default function SeekerApplicationsPage() {
  return (
    <Card>
      <CardHeader
        title="My applications"
        description="Submit from a job listing, then track status here. Withdrawal is only available for active stages."
      />
      <ApplicationListPanel workspace="seeker" />
    </Card>
  );
}
