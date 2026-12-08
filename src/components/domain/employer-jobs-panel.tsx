"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { JobForm } from "./job-form";
import { readApiError } from "@/lib/api/client";
import type { JobRecord } from "@/lib/domains/jobs/types";
import type { JobStatus } from "@/lib/domains/jobs/status";
import { formatDate } from "@/lib/utils";

const tones: Record<JobStatus, "success" | "neutral" | "warning" | "danger" | "accent"> = {
  DRAFT: "neutral",
  PENDING_REVIEW: "warning",
  ACTIVE: "success",
  PAUSED: "accent",
  CLOSED: "neutral",
  REMOVED: "danger",
};

export function EmployerJobsPanel() {
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/v1/employer/jobs");
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = (await response.json()) as { data: JobRecord[] };
      setJobs(payload.data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load jobs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(job: JobRecord, action: "publish" | "pause" | "close") {
    setBusyId(job.id);
    setError("");
    try {
      const response = await fetch(`/api/v1/jobs/${encodeURIComponent(job.id)}/${action}`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(await readApiError(response));
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : `Could not ${action} job.`);
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Post a job"
          description="Creates a draft, then publishes it. Verified organizations go live immediately; others enter review."
        />
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg border border-coffee/15 bg-cream px-4 py-3 text-sm font-semibold text-coffee [&::-webkit-details-marker]:hidden">
            <span>Open job form</span>
            <span className="text-caramel transition-transform group-open:rotate-45" aria-hidden="true">+</span>
          </summary>
          <div className="pt-5">
            <JobForm />
          </div>
        </details>
      </Card>

      <Card>
        <CardHeader
          title="Your vacancies"
          description="Status changes are validated against the job lifecycle and scoped to your organization."
          action={<Button type="button" variant="ghost" size="sm" onClick={() => void load()}>Refresh</Button>}
        />
        {error ? <p role="alert" className="mb-4 text-sm text-rose-800">{error}</p> : null}
        {loading ? (
          <p className="text-sm text-coffee/75">Loading jobs…</p>
        ) : jobs.length === 0 ? (
          <p className="text-sm text-coffee/75">No jobs yet. Use the form above to create your first draft.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-beige text-xs uppercase tracking-wide text-coffee/75">
                <tr>
                  <th className="py-3 pr-4">Role</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Skills</th>
                  <th className="py-3">Closes / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="py-4 pr-4">
                      <p className="font-medium">{job.title}</p>
                      <p className="text-xs text-coffee/75">{job.location} · {job.workArrangement.replace("_", " ")}</p>
                    </td>
                    <td className="py-4 pr-4"><Badge tone={tones[job.status]}>{job.status.replace("_", " ")}</Badge></td>
                    <td className="py-4 pr-4 text-coffee/75">{job.requiredSkills.join(", ")}</td>
                    <td className="py-4">
                      <p className="text-xs text-coffee/75">{job.closingAt ? formatDate(job.closingAt) : "No deadline"}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {(job.status === "DRAFT" || job.status === "PENDING_REVIEW" || job.status === "PAUSED") ? (
                          <Button type="button" size="sm" disabled={busyId === job.id} onClick={() => void act(job, "publish")}>Publish</Button>
                        ) : null}
                        {job.status === "ACTIVE" ? (
                          <Button type="button" size="sm" variant="outline" disabled={busyId === job.id} onClick={() => void act(job, "pause")}>Pause</Button>
                        ) : null}
                        {(job.status === "ACTIVE" || job.status === "PAUSED") ? (
                          <Button type="button" size="sm" variant="ghost" disabled={busyId === job.id} onClick={() => void act(job, "close")}>Close</Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
