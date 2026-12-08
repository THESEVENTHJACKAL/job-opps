import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { reportsMock } from "@/lib/mock/data";

export default function AdminModerationPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="User reports" description="Reports enter an SLA queue. Resolution requires a reason code and writes an audit entry." />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige text-xs uppercase tracking-wide text-coffee/75">
              <tr>
                <th className="py-3 pr-4">Target</th>
                <th className="py-3 pr-4">Reason</th>
                <th className="py-3 pr-4">Received</th>
                <th className="py-3">Resolve</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {reportsMock.map((report) => (
                <tr key={report.id}>
                  <td className="py-4 pr-4 font-medium">{report.target}</td>
                  <td className="py-4 pr-4"><Badge tone="warning">{report.reason}</Badge></td>
                  <td className="py-4 pr-4 text-coffee/75">{new Date(report.receivedAt).toLocaleDateString("en-NG")}</td>
                  <td className="py-4"><Button type="button" size="sm" variant="outline" disabled>Review</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
