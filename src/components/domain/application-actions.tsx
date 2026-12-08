"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { readApiError } from "@/lib/api/client";
import {
  canTransitionApplication,
  nextApplicationStatuses,
  type ApplicationStatus,
} from "@/lib/domains/applications/status";

interface Note {
  id: string;
  body: string;
  authorId: string;
  createdAt: string;
}

export function ApplicationActions({
  workspace,
  applicationId,
  status,
  onChanged,
}: {
  workspace: "seeker" | "employer";
  applicationId: string;
  status: ApplicationStatus;
  onChanged: () => void;
}) {
  const [current, setCurrent] = useState(status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [noteBody, setNoteBody] = useState("");

  useEffect(() => setCurrent(status), [status]);

  async function changeStatus(to: ApplicationStatus) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/applications/${encodeURIComponent(applicationId)}/status`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: to }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = (await response.json()) as { data: { status: ApplicationStatus } };
      setCurrent(payload.data.status);
      onChanged();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not change status.");
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/applications/${encodeURIComponent(applicationId)}/withdraw`, {
        method: "POST",
      });
      if (!response.ok) throw new Error(await readApiError(response));
      setCurrent("WITHDRAWN");
      onChanged();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not withdraw application.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleNotes() {
    if (showNotes) {
      setShowNotes(false);
      return;
    }
    setShowNotes(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/applications/${encodeURIComponent(applicationId)}/notes`);
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = (await response.json()) as { data: Note[] };
      setNotes(payload.data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load notes.");
    }
  }

  async function addNote(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/v1/applications/${encodeURIComponent(applicationId)}/notes`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ body: noteBody }),
      });
      if (!response.ok) throw new Error(await readApiError(response));
      const payload = (await response.json()) as { data: Note };
      setNotes((previous) => [...previous, payload.data]);
      setNoteBody("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save note.");
    } finally {
      setBusy(false);
    }
  }

  const nextStatuses = nextApplicationStatuses(current).filter((item) => item !== "WITHDRAWN");

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {workspace === "employer"
          ? nextStatuses.map((to) => (
              <Button key={to} type="button" size="sm" variant="outline" disabled={busy} onClick={() => void changeStatus(to)}>
                {to.replaceAll("_", " ")}
              </Button>
            ))
          : null}

        {workspace === "seeker" && canTransitionApplication(current, "WITHDRAWN") ? (
          <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => void withdraw()}>
            Withdraw
          </Button>
        ) : null}

        {workspace === "employer" ? (
          <Button type="button" size="sm" variant="ghost" onClick={() => void toggleNotes()}>
            {showNotes ? "Hide notes" : "Private notes"}
          </Button>
        ) : null}
      </div>

      {showNotes ? (
        <div className="rounded-lg border border-beige bg-cream/60 p-3 text-xs">
          <p className="font-semibold">Private employer notes · not visible to candidates</p>
          {notes.length ? (
            <ul className="mt-2 space-y-1 text-coffee/75">
              {notes.map((note) => (
                <li key={note.id} className="border-b border-beige py-1 last:border-0">
                  {note.body}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-coffee/75">No notes yet.</p>
          )}
          <form onSubmit={addNote} className="mt-3 flex gap-2">
            <input
              value={noteBody}
              onChange={(event) => setNoteBody(event.target.value)}
              className="field min-w-0 flex-1 py-1.5"
              placeholder="Add an internal note"
              aria-label="Add an internal note"
            />
            <Button type="submit" size="sm" disabled={busy || !noteBody.trim()}>Save</Button>
          </form>
        </div>
      ) : null}

      {error ? <p role="alert" className="text-xs text-rose-800">{error}</p> : null}
    </div>
  );
}
