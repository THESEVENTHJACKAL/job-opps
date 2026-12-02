import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
}) {
  return (
    <Card className="flex items-start gap-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-beige/70 text-coffee" aria-hidden="true">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-sm text-coffee/70">{label}</p>
        <p className="mt-1 text-2xl font-bold text-coffee">{value}</p>
        {hint ? <p className="mt-1 text-xs text-coffee/60">{hint}</p> : null}
      </div>
    </Card>
  );
}
