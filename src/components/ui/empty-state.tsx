export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-coffee/20 bg-white/50 px-6 py-10 text-center">
      {icon ? <div className="mx-auto mb-3 text-caramel">{icon}</div> : null}
      <h3 className="font-display text-lg font-semibold text-coffee">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-coffee/75">{description}</p>
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}
