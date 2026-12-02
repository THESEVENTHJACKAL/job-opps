import { MessageSquare } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

export default function SeekerMessagesPage() {
  return (
    <EmptyState
      icon={<MessageSquare size={28} />}
      title="No conversations yet"
      description="Conversations start from an application, an employer invitation, or an opted-in profile. You can report or block abusive accounts from any message."
    />
  );
}
