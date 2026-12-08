import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { verificationQueueMock } from "@/lib/mock/data";

export default function AdminVerificationsPage() {
  return (
    <Card>
      <CardHeader title="Verification queue" description="Review evidence, record a reason code, and notify the organization. Every decision is audited." />
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-beige text-xs uppercase tracking-wide text-coffee/75">
            <tr>
              <th className="py-3 pr-4">Organization</th>
              <th className="py-3 pr-4">Submitted</th>
              <th className="py-3 pr-4">Evidence</th>
              <th className="py-3">Decision</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige">
            {verificationQueueMock.map((item) => (
              <tr key={item.id}>
                <td className="py-4 pr-4 font-medium">{item.organization}</td>
                <td className="py-4 pr-4 text-coffee/75">{new Date(item.submittedAt).toLocaleDateString("en-NG")}</td>
                <td className="py-4 pr-4"><Badge tone="neutral">{item.evidenceCount} files</Badge></td>
                <td className="py-4 flex flex-wrap gap-2">
                  <Button type="button" size="sm" disabled>Approve</Button>
                  <Button type="button" size="sm" variant="outline" disabled>Request action</Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
