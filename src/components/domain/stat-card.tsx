import type { LucideIcon } from "lucide-react";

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
    <div className="flex items-start gap-3 bg-white px-4 py-5 sm:px-5">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-beige/60 text-coffee" aria-hidden="true">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-coffee/75">{label}</p>
        <p className="tabular mt-1 font-display text-3xl leading-none text-coffee">{value}</p>
        {hint ? <p className="mt-1.5 text-xs leading-relaxed text-coffee/75">{hint}</p> : null}
      </div>
    </div>
  );
}
