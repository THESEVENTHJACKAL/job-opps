import { InfoPage } from "@/components/layout/info-page";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <InfoPage eyebrow="Account" title="Log in" description="The scaffold uses a development session stub; the auth provider is wired in the next integration step.">
      <Card>
        <form className="grid gap-4" aria-label="Log in">
          <div>
            <label htmlFor="email" className="text-sm font-semibold">Email</label>
            <input id="email" type="email" autoComplete="email" className="mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm" placeholder="you@example.com" />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-semibold">Password</label>
            <input id="password" type="password" autoComplete="current-password" className="mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm" />
          </div>
          <Button type="button" disabled>Continue (auth integration pending)</Button>
        </form>
      </Card>
    </InfoPage>
  );
}
