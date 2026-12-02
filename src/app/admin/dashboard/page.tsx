import { BadgeCheck, Flag, ShieldAlert, Sparkles } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/domain/stat-card";
import { Badge } from "@/components/ui/badge";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending verifications" value={2} hint="Oldest: 2 days" icon={BadgeCheck} />
        <StatCard label="Open reports" value={2} hint="Fraud SLA: 2 business days" icon={Flag} />
        <StatCard label="Jobs in review" value={1} icon={ShieldAlert} />
        <StatCard label="AI safety flags" value={0} icon={Sparkles} />
      </div>

      <Card>
        <CardHeader title="Operational status" description="Targets are defined in the product PRD; live metrics arrive with the admin dashboard integration." />
        <ul className="space-y-3 text-sm">
          <li className="flex items-center justify-between gap-3 rounded-xl bg-cream/70 px-4 py-3">
            <span>Fraud report review time</span>
            <Badge tone="success">SLA on track</Badge>
          </li>
          <li className="flex items-center justify-between gap-3 rounded-xl bg-cream/70 px-4 py-3">
            <span>Verification evidence access</span>
            <Badge tone="neutral">Signed links only</Badge>
          </li>
          <li className="flex items-center justify-between gap-3 rounded-xl bg-cream/70 px-4 py-3">
            <span>Audit trail</span>
            <Badge tone="success">Append-only</Badge>
          </li>
        </ul>
      </Card>
    </div>
  );
}
