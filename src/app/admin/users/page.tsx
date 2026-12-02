import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export default function AdminUsersPage() {
  return (
    <Card>
      <CardHeader title="Users and organizations" description="Account suspension, role changes, and appeals require authorization and an audit entry." />
      <EmptyState
        title="Directory management is pending"
        description="The schema includes account states, organization membership, blocks, and appeals. The admin directory UI is a P1 workstream."
      />
    </Card>
  );
}
