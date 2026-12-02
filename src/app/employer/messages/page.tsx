import { MessageSquare } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function EmployerMessagesPage() {
  return (
    <EmptyState
      icon={<MessageSquare size={28} />}
      title="No conversations yet"
      description="Start a conversation from an applicant profile or an accepted candidate. Every message is reportable and scoped to participants."
    />
  );
}
