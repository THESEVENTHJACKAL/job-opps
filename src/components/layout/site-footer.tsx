import Link from "next/link";

const columns = [
  {
    title: "Job seekers",
    links: [
      { href: "/find-jobs", label: "Find jobs" },
      { href: "/seeker/profile", label: "Build a profile" },
      { href: "/seeker/applications", label: "Track applications" },
    ],
  },
  {
    title: "Employers",
    links: [
      { href: "/for-employers", label: "Hire talent" },
      { href: "/employer/jobs", label: "Manage jobs" },
      { href: "/employer/organization", label: "Verification" },
    ],
  },
  {
    title: "Platform",
    links: [
      { href: "/about", label: "About" },
      { href: "/help", label: "Help and FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-coffee/15 bg-cream">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="font-display text-lg tracking-tight text-coffee">
            Talent<span className="text-caramel">/</span>Opportunity
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-coffee/75">
            Connecting talent with opportunity through clear profiles, explainable matching, and verified employers.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-xs font-semibold text-coffee/75">{column.title}</h2>
            <ul className="mt-3 space-y-2 text-sm text-coffee/75">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-coffee">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-coffee/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-4 text-xs text-coffee/75">
          <p>© {new Date().getFullYear()} Talent Opportunity Platform</p>
          <p>Placeholder brand. Terms, privacy, and community guidelines publish before launch.</p>
        </div>
      </div>
    </footer>
  );
}
