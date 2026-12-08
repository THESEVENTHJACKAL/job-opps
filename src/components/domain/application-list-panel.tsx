"use client";

import { useCallback, useEffect, useState } from "react";
import { StatusPill } from "@/components/ui/status-pill";
import { Button } from "@/components/ui/button";
import { ApplicationActions } from "./application-actions";
import { readApiError } from "@/lib/api/client";
import type { ApplicationStatus } from "@/lib/domains/applications/status";
import { formatDate } from "@/lib/utils";

interface ApplicationView {
  id: string;
  jobId: string;
  jobTitle: string;
  status: ApplicationStatus;
  submittedAt: string;
  updatedAt: string;
  source: "ORGANIC" | "RECOMMENDATION";
}

export function ApplicationListPanel({ workspace }: { workspace: "seeker" | "employer" }) {
  const [applications, setApplications] = useState<ApplicationView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/applications?workspace=${workspace}`);
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = (await response.json()) as { data: ApplicationView[] };
      setApplications(payload.data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load applications.");
    } finally {
      setLoading(false);
    }
  }, [workspace]);

  useEffect(() => {
    void load();
  }, [load, reloadKey]);

  return (
    <div className="space-y-3">
      {error ? <p role="alert" className="text-sm text-rose-800">{error}</p> : null}
      {loading ? (
        <p role="status" className="text-sm text-coffee/75">Loading applications…</p>
      ) : applications.length === 0 ? (
        <p className="text-sm text-coffee/75">No applications to show yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-beige text-xs font-semibold text-coffee/75">
              <tr>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Submitted</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Source</th>
                <th className="py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {applications.map((application) => (
                <tr key={application.id}>
                  <td className="py-3 pr-4 font-medium">{application.jobTitle}</td>
                  <td className="py-3 pr-4 text-coffee/75">{formatDate(application.submittedAt)}</td>
                  <td className="py-3 pr-4"><StatusPill status={application.status} /></td>
                  <td className="py-3 pr-4 text-xs text-coffee/75">{application.source.toLowerCase()}</td>
                  <td className="py-3">
                    <ApplicationActions
                      workspace={workspace}
                      applicationId={application.id}
                      status={application.status}
                      onChanged={() => setReloadKey((value) => value + 1)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex justify-end">
        <Button type="button" variant="ghost" size="sm" onClick={() => setReloadKey((value) => value + 1)}>Refresh</Button>
      </div>
    </div>
  );
}
