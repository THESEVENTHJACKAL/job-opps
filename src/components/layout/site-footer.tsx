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
      { href: "/help", label: "Help / FAQ" },
      { href: "/contact", label: "Contact" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-beige bg-beige/40">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4 lg:px-6">
        <div>
          <p className="font-bold text-coffee">Talent/Opportunity</p>
          <p className="mt-2 max-w-xs text-sm text-coffee/70">
            Connecting talent with opportunity through clear profiles, explainable matching, and trusted employers.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-sm font-semibold text-coffee">{column.title}</h2>
            <ul className="mt-3 space-y-2 text-sm text-coffee/70">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-caramel">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-beige/70 px-4 py-5 text-center text-xs text-coffee/60">
        © {new Date().getFullYear()} Talent Opportunity Platform · Placeholder brand · Terms, Privacy, and Community Guidelines to be published before launch.
      </div>
    </footer>
  );
}
