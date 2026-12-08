import { BadgeCheck, Flag, ShieldAlert, Sparkles } from "lucide-react";
import { StatCard } from "@/components/domain/stat-card";
import { Badge } from "@/components/ui/badge";

const status = [
  { label: "Fraud report review time", value: "SLA on track", tone: "success" },
  { label: "Verification evidence access", value: "Signed links only", tone: "neutral" },
  { label: "Audit trail", value: "Append-only", tone: "success" },
] as const;

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="surface grid gap-px overflow-hidden bg-beige sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pending verifications" value={2} hint="Oldest: 2 days" icon={BadgeCheck} />
        <StatCard label="Open reports" value={2} hint="Fraud SLA: 2 business days" icon={Flag} />
        <StatCard label="Jobs in review" value={1} icon={ShieldAlert} />
        <StatCard label="AI safety flags" value={0} icon={Sparkles} />
      </div>

      <section className="surface p-6">
        <div className="border-b border-beige pb-4">
          <p className="eyebrow">Operations</p>
          <h2 className="mt-1 text-xl leading-tight">Operational status</h2>
          <p className="mt-1 max-w-2xl text-sm text-coffee/75">
            Targets are defined in the product PRD; live metrics arrive with the admin dashboard integration.
          </p>
        </div>
        <ul className="divide-y divide-beige text-sm">
          {status.map((item) => (
            <li key={item.label} className="flex flex-wrap items-center justify-between gap-3 py-3 last:pb-0">
              <span>{item.label}</span>
              <Badge tone={item.tone}>{item.value}</Badge>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
