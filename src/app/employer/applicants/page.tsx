import { ApplicationListPanel } from "@/components/domain/application-list-panel";
import { Card, CardHeader } from "@/components/ui/card";

export const metadata = { title: "Applicants" };

export default function EmployerApplicantsPage() {
  return (
    <Card>
      <CardHeader
        title="Applicants"
        description="Employer notes are private. Stage changes are validated against the application state machine and create a notification."
      />
      <ApplicationListPanel workspace="employer" />
    </Card>
  );
}
