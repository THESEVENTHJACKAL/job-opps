import { BadgeCheck, UploadCloud } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AiSuggestion } from "@/components/domain/ai-suggestion";
import { requirePageSession } from "@/lib/auth/session";
import { seekerProfileMock } from "@/lib/mock/data";
import { cvRepository } from "@/lib/repositories/memory";

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="text-sm font-semibold" htmlFor={label.replace(/\s+/g, "-").toLowerCase()}>
        {label}
      </label>
      <input
        id={label.replace(/\s+/g, "-").toLowerCase()}
        defaultValue={value}
        className="mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm"
      />
    </div>
  );
}

export default async function SeekerProfilePage() {
  const session = await requirePageSession("seeker");
  const cvs = await cvRepository.listForProfile(session.userId);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader
          title="Professional profile"
          description="Only you control visibility. Contact details and CVs are private by default."
          action={<Badge tone="neutral">Visibility: Private</Badge>}
        />
        <form className="grid gap-4 md:grid-cols-2">
          <Field label="Name" value={session.displayName} />
          <Field label="Headline" value={seekerProfileMock.headline} />
          <Field label="Location" value={seekerProfileMock.location} />
          <Field label="Desired roles" value={seekerProfileMock.desiredRoles.join(", ")} />
          <div className="md:col-span-2">
            <label htmlFor="summary" className="text-sm font-semibold">Summary</label>
            <textarea
              id="summary"
              rows={4}
              defaultValue="Frontend engineer with six years of experience building accessible web applications in React and TypeScript."
              className="mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm"
            />
          </div>
        </form>
      </Card>

      <Card>
        <CardHeader title="Skills" description="Confirm extracted skills before they are used for matching." />
        <div className="flex flex-wrap gap-2">
          {seekerProfileMock.skills.map((skill) => (
            <Badge key={skill.name} tone="accent">
              <BadgeCheck size={12} aria-hidden="true" /> {skill.name} · {skill.years} yrs
            </Badge>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader
          title="CV"
          description="PDF, DOC, or DOCX up to 10 MB. Files are private and scanned before use."
          action={<Button type="button" variant="outline" disabled><UploadCloud size={16} aria-hidden="true" /> Upload (storage pending)</Button>}
        />
        {cvs.length ? (
          <ul className="divide-y divide-beige text-sm">
            {cvs.map((cv) => (
              <li key={cv.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="font-medium">{cv.fileName}</span>
                <Badge tone={cv.scanStatus === "CLEAN" ? "success" : "neutral"}>{cv.scanStatus.toLowerCase()}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-coffee/70">No CV uploaded. Upload wiring lands with private object storage.</p>
        )}
      </Card>

      <AiSuggestion
        title="Profile writing assistant"
        text="Consider leading with the outcome of your most recent project, then name the technologies you used. Keep it to two or three sentences."
      />
    </div>
  );
}
