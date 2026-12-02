"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { readApiError } from "@/lib/api/client";

interface CvOption {
  id: string;
  fileName: string;
  scanStatus: "PENDING" | "CLEAN" | "INFECTED" | "FAILED";
}

export function ApplyPanel({ jobId }: { jobId: string }) {
  const [cvs, setCvs] = useState<CvOption[]>([]);
  const [selectedCv, setSelectedCv] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const keyRef = useRef("");

  useEffect(() => {
    keyRef.current = `apply-${jobId}-${crypto.randomUUID()}`;
    let active = true;
    fetch("/api/v1/cvs")
      .then(async (response) => {
        if (!response.ok) throw new Error(await readApiError(response));
        return (await response.json()) as { data: CvOption[] };
      })
      .then((payload) => {
        if (!active) return;
        const ready = payload.data.filter((cv) => cv.scanStatus === "CLEAN");
        setCvs(ready);
        setSelectedCv(ready[0]?.id ?? "");
      })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : "Could not load CVs.");
      });
    return () => {
      active = false;
    };
  }, [jobId]);

  async function submit() {
    setState("saving");
    setError("");
    setMessage("");
    if (!keyRef.current) keyRef.current = `apply-${jobId}-${crypto.randomUUID()}`;

    try {
      const response = await fetch("/api/v1/applications", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "idempotency-key": keyRef.current,
        },
        body: JSON.stringify({
          jobId,
          cvDocumentId: selectedCv,
          answers: [],
          source: "ORGANIC",
        }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = (await response.json()) as { data: { id: string; status: string } };
      setMessage(`Application ${payload.data.id} submitted (${payload.data.status}).`);
      setState("done");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit the application.");
      setState("idle");
    }
  }

  if (cvs.length === 0) {
    return (
      <p className="text-sm text-coffee/70">
        No scanned CV is available. <Link href="/seeker/profile" className="font-semibold text-caramel hover:underline">Add one in your profile</Link> before applying.
      </p>
    );
  }

  return (
    <div className="flex flex-wrap items-end gap-3 border-t border-beige pt-4">
      <div className="min-w-56 flex-1">
        <label htmlFor={`cv-${jobId}`} className="text-xs font-semibold uppercase tracking-wide text-coffee/60">Apply with CV</label>
        <select
          id={`cv-${jobId}`}
          value={selectedCv}
          onChange={(event) => setSelectedCv(event.target.value)}
          className="mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm"
        >
          {cvs.map((cv) => (
            <option key={cv.id} value={cv.id}>{cv.fileName}</option>
          ))}
        </select>
      </div>
      <Button type="button" onClick={() => void submit()} disabled={!selectedCv || state === "saving"}>
        {state === "saving" ? "Submitting…" : state === "done" ? "Submitted" : "Apply"}
      </Button>
      {message ? (
        <p className="w-full text-sm font-semibold text-emerald-800">
          {message} <Link href="/seeker/applications" className="underline">Track it</Link>
        </p>
      ) : null}
      {error ? <p role="alert" className="w-full text-sm text-rose-800">{error}</p> : null}
    </div>
  );
}
