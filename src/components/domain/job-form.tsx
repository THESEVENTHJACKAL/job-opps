"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { readApiError } from "@/lib/api/client";

function text(form: FormData, name: string) {
  return String(form.get(name) ?? "").trim();
}

function list(form: FormData, name: string) {
  return text(form, name)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function money(form: FormData, name: string) {
  const value = text(form, name);
  return value ? Number(value) : undefined;
}

export function JobForm() {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("saving");
    setError("");
    setMessage("");

    const form = new FormData(event.currentTarget);
    const closingDate = text(form, "closingAt");
    const payload = {
      title: text(form, "title"),
      description: text(form, "description"),
      responsibilities: text(form, "responsibilities"),
      employmentType: text(form, "employmentType"),
      workArrangement: text(form, "workArrangement"),
      location: text(form, "location"),
      salaryMin: money(form, "salaryMin"),
      salaryMax: money(form, "salaryMax"),
      salaryDisclosed: form.get("salaryDisclosed") === "on",
      currency: text(form, "currency") || "NGN",
      minYearsExperience: Number(text(form, "minYearsExperience") || 0),
      requiredSkills: list(form, "requiredSkills"),
      preferredSkills: list(form, "preferredSkills"),
      roles: list(form, "roles"),
      ...(closingDate ? { closingAt: new Date(`${closingDate}T23:59:59Z`).toISOString() } : {}),
    };

    try {
      const created = await fetch("/api/v1/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!created.ok) throw new Error(await readApiError(created));
      const { data: job } = (await created.json()) as { data: { id: string } };

      const published = await fetch(`/api/v1/jobs/${encodeURIComponent(job.id)}/publish`, {
        method: "POST",
      });
      if (!published.ok) throw new Error(await readApiError(published));

      setMessage(`Draft created and published: ${job.id}`);
      setState("done");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create the job.");
      setState("idle");
    }
  }

  const inputClass = "mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm";
  const labelClass = "text-sm font-semibold";

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
      <div className="md:col-span-2">
        <label className={labelClass} htmlFor="job-title">Role title</label>
        <input id="job-title" name="title" required minLength={5} className={inputClass} placeholder="Senior Frontend Engineer" />
      </div>

      <div className="md:col-span-2">
        <label className={labelClass} htmlFor="job-description">Description</label>
        <textarea id="job-description" name="description" required minLength={20} rows={3} className={inputClass} placeholder="Describe the role and what success looks like." />
      </div>

      <div className="md:col-span-2">
        <label className={labelClass} htmlFor="job-responsibilities">Responsibilities</label>
        <textarea id="job-responsibilities" name="responsibilities" rows={3} className={inputClass} placeholder="Separate responsibilities with sentences." />
      </div>

      <div>
        <label className={labelClass} htmlFor="employment-type">Employment type</label>
        <select id="employment-type" name="employmentType" defaultValue="FULL_TIME" className={inputClass}>
          {["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP", "TEMPORARY", "FREELANCE"].map((value) => (
            <option key={value} value={value}>{value.replaceAll("_", " ")}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="work-arrangement">Work arrangement</label>
        <select id="work-arrangement" name="workArrangement" defaultValue="HYBRID" className={inputClass}>
          {["ON_SITE", "HYBRID", "REMOTE"].map((value) => (
            <option key={value} value={value}>{value.replaceAll("_", " ")}</option>
          ))}
        </select>
      </div>

      <div>
        <label className={labelClass} htmlFor="job-location">Location</label>
        <input id="job-location" name="location" required minLength={2} className={inputClass} placeholder="Lagos or Remote" />
      </div>

      <div>
        <label className={labelClass} htmlFor="job-experience">Minimum years of experience</label>
        <input id="job-experience" name="minYearsExperience" type="number" min={0} defaultValue={0} className={inputClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="salary-min">Salary min (minor units)</label>
        <input id="salary-min" name="salaryMin" type="number" min={0} className={inputClass} placeholder="100000000" />
      </div>

      <div>
        <label className={labelClass} htmlFor="salary-max">Salary max (minor units)</label>
        <input id="salary-max" name="salaryMax" type="number" min={0} className={inputClass} placeholder="160000000" />
      </div>

      <div>
        <label className={labelClass} htmlFor="currency">Currency</label>
        <input id="currency" name="currency" defaultValue="NGN" maxLength={3} className={inputClass} />
      </div>

      <div>
        <label className={labelClass} htmlFor="closing-at">Closing date</label>
        <input id="closing-at" name="closingAt" type="date" className={inputClass} />
      </div>

      <div className="md:col-span-2">
        <label className="flex items-center gap-2 text-sm">
          <input name="salaryDisclosed" type="checkbox" className="h-4 w-4 accent-[#b87945]" />
          Disclose salary range to candidates
        </label>
      </div>

      <div>
        <label className={labelClass} htmlFor="required-skills">Required skills (comma separated)</label>
        <input id="required-skills" name="requiredSkills" required className={inputClass} placeholder="React, TypeScript, Accessibility" />
      </div>

      <div>
        <label className={labelClass} htmlFor="preferred-skills">Preferred skills (comma separated)</label>
        <input id="preferred-skills" name="preferredSkills" className={inputClass} placeholder="Next.js, Testing" />
      </div>

      <div className="md:col-span-2">
        <label className={labelClass} htmlFor="roles">Matching role titles (comma separated)</label>
        <input id="roles" name="roles" className={inputClass} placeholder="Frontend Engineer, Software Engineer" />
      </div>

      <div className="md:col-span-2 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={state === "saving"}>
          {state === "saving" ? "Creating…" : "Create and publish"}
        </Button>
        {message ? <p className="text-sm font-semibold text-emerald-800">{message}</p> : null}
        {error ? <p role="alert" className="text-sm text-rose-800">{error}</p> : null}
      </div>
    </form>
  );
}
