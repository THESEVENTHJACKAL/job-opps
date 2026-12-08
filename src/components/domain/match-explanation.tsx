import { Badge } from "@/components/ui/badge";
import type { MatchExplanation as Explanation } from "@/lib/domains/matching/types";

function List({ title, items, tone }: { title: string; items: string[]; tone: "success" | "warning" | "danger" }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="eyebrow">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-coffee/80">
            <Badge tone={tone} className="mt-0.5 shrink-0 px-1.5 py-0.5 text-[10px]">
              {tone === "success" ? "Yes" : tone === "warning" ? "Partial" : "Gap"}
            </Badge>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MatchExplanation({ explanation }: { explanation: Explanation }) {
  return (
    <div className="surface space-y-5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-beige pb-4">
        <p className="font-display text-base font-semibold text-coffee">{explanation.summary}</p>
        <Badge tone="neutral">Data completeness {explanation.dataCompleteness}%</Badge>
      </div>

      <List title="Matched" items={explanation.matched} tone="success" />
      <List title="Partial" items={explanation.partial} tone="warning" />
      <List title="Gaps" items={explanation.missing} tone="danger" />

      {explanation.constraints.length ? (
        <div className="rounded-lg bg-cream p-4">
          <p className="eyebrow">Stated requirements to check</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-coffee/80">
            {explanation.constraints.map((constraint) => (
              <li key={constraint}>{constraint}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="text-xs leading-relaxed text-coffee/75">{explanation.disclaimer}</p>
    </div>
  );
}
