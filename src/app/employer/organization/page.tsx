import { BadgeCheck, FileCheck2, Globe2, IdCard } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { requirePageSession } from "@/lib/auth/session";
import { getOrganization } from "@/lib/domains/organizations/registry";

const evidence = [
  { icon: FileCheck2, label: "Business registration document", state: "Received" },
  { icon: Globe2, label: "Website / domain proof", state: "Received" },
  { icon: IdCard, label: "Authorized representative ID", state: "Not required for registered company" },
];

export default async function EmployerOrganizationPage() {
  const session = await requirePageSession("employer");
  const organization = session.organizationId ? getOrganization(session.organizationId) : null;
  const verified = organization?.verificationStatus === "VERIFIED";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Organization profile"
          description="Organization records are separate from individual user profiles."
          action={
            <Badge tone={verified ? "success" : "neutral"}>
              {verified ? <BadgeCheck size={12} aria-hidden="true" /> : null}
              {verified ? "Verified" : "Not verified"}
            </Badge>
          }
        />
        <dl className="grid gap-4 text-sm md:grid-cols-2">
          <div><dt className="text-coffee/60">Name</dt><dd className="font-medium">{organization?.name ?? "Your organization"}</dd></div>
          <div><dt className="text-coffee/60">Industry</dt><dd className="font-medium">Not provided</dd></div>
          <div><dt className="text-coffee/60">Location</dt><dd className="font-medium">Not provided</dd></div>
          <div><dt className="text-coffee/60">Website</dt><dd className="font-medium">Not provided</dd></div>
        </dl>
      </Card>

      <Card>
        <CardHeader title="Verification" description="Evidence is stored privately and accessed by admins through short-lived signed links." />
        <ul className="space-y-3">
          {evidence.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label} className="flex items-center gap-3 rounded-xl border border-beige bg-cream/60 px-4 py-3 text-sm">
                <Icon size={18} className="text-caramel" aria-hidden="true" />
                <span className="font-medium">{item.label}</span>
                <span className="ml-auto text-coffee/60">{item.state}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button type="button" variant="outline" disabled>Add evidence (storage pending)</Button>
          <Button type="button" variant="ghost" disabled>Re-submit for review</Button>
        </div>
      </Card>
    </div>
  );
}
