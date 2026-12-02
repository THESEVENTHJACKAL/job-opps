import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const entries = [
  { id: "log-1", action: "VERIFICATION_APPROVED", target: "Organization · Northline Systems", at: "2026-11-28T11:20:00Z" },
  { id: "log-2", action: "JOB_REMOVED", target: "Job · Quick Cash Agent", at: "2026-11-30T15:05:00Z" },
  { id: "log-3", action: "ROLE_CHANGED", target: "User · recruiter-774", at: "2026-12-01T08:40:00Z" },
];

export default function AdminAuditPage() {
  return (
    <Card>
      <CardHeader title="Audit logs" description="Append-only records of sensitive actions. Private note bodies and document contents are never stored here." />
      <ul className="divide-y divide-beige">
        {entries.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4 text-sm">
            <div>
              <p className="font-medium">{entry.action}</p>
              <p className="text-coffee/60">{entry.target}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-coffee/60">{new Date(entry.at).toLocaleString("en-NG")}</span>
              <Badge tone="neutral">Recorded</Badge>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
