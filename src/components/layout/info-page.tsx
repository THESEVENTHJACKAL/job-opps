import { getOptionalSession } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export async function InfoPage({
  title,
  description,
  width = "default",
  children,
}: {
  title: string;
  description?: string;
  width?: "default" | "narrow";
  children?: React.ReactNode;
}) {
  const session = await getOptionalSession();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={session ?? undefined} />
      <main id="main-content" className="flex-1">
        <header className="border-b border-coffee/15 bg-white">
          <div className="container-page py-12 lg:py-16">
            <h1 className="max-w-4xl font-display text-4xl leading-[1.05] tracking-tight sm:text-5xl">{title}</h1>
            {description ? (
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-coffee/75">{description}</p>
            ) : null}
          </div>
        </header>
        <div className="container-page py-10 lg:py-12">
          <div className={cn("mx-auto space-y-8", width === "narrow" ? "max-w-xl" : "max-w-4xl")}>{children}</div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
