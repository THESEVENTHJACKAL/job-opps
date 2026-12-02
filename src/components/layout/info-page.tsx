import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function InfoPage({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 lg:px-6">
        {eyebrow ? <p className="text-sm font-semibold uppercase tracking-wide text-caramel">{eyebrow}</p> : null}
        <h1 className="mt-2 text-3xl font-bold md:text-4xl">{title}</h1>
        {description ? <p className="mt-4 text-lg text-coffee/75">{description}</p> : null}
        <div className="mt-8 space-y-6">{children}</div>
      </main>
      <SiteFooter />
    </div>
  );
}
