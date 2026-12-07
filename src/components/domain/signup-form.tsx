"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { BriefcaseBusiness, UserRoundSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { signUpAction, type AuthActionState } from "@/lib/auth/actions";
import { cn } from "@/lib/utils";

type SignupRole = "seeker" | "employer";

const roles: { value: SignupRole; title: string; description: string; icon: typeof UserRoundSearch }[] = [
  {
    value: "seeker",
    title: "Find a job",
    description: "Build a profile, discover relevant roles, and track applications.",
    icon: UserRoundSearch,
  },
  {
    value: "employer",
    title: "Hire talent",
    description: "Create an organization, post roles, and review applicants.",
    icon: BriefcaseBusiness,
  },
];

const initialState: AuthActionState = {};

export function SignupForm({ initialRole = "seeker", next = "" }: { initialRole?: SignupRole; next?: string }) {
  const [role, setRole] = useState<SignupRole>(initialRole);
  const [state, formAction, pending] = useActionState(signUpAction, initialState);

  const inputClass = "mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm";

  return (
    <form action={formAction} className="grid gap-6" aria-label="Create an account">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <fieldset>
        <legend className="text-sm font-semibold">How will you use the platform?</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {roles.map((option) => {
            const Icon = option.icon;
            const selected = role === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-2xl border p-4 transition-colors",
                  selected ? "border-caramel bg-caramel/10" : "border-beige bg-white hover:border-caramel/50",
                )}
              >
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={selected}
                  onChange={() => setRole(option.value)}
                  className="sr-only"
                />
                <span
                  className={cn(
                    "grid h-10 w-10 shrink-0 place-items-center rounded-xl",
                    selected ? "bg-caramel text-white" : "bg-beige/70 text-caramel",
                  )}
                  aria-hidden="true"
                >
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block font-semibold">{option.title}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-coffee/70">{option.description}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="signup-name" className="text-sm font-semibold">
            Full name
          </label>
          <input
            id="signup-name"
            name="name"
            required
            autoComplete="name"
            className={inputClass}
            placeholder="Ada Okafor"
          />
        </div>
        <div>
          <label htmlFor="signup-email" className="text-sm font-semibold">
            Email address
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className={inputClass}
            placeholder="you@example.com"
          />
        </div>
      </div>

      {role === "employer" ? (
        <div>
          <label htmlFor="signup-company" className="text-sm font-semibold">
            Organization name
          </label>
          <input
            id="signup-company"
            name="companyName"
            required
            autoComplete="organization"
            className={inputClass}
            placeholder="Northline Systems"
          />
          <p className="mt-1 text-xs text-coffee/60">
            You will be the organization owner. Verification is required before roles go live.
          </p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="signup-password" className="text-sm font-semibold">
            Password
          </label>
          <input
            id="signup-password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
            placeholder="At least 8 characters"
          />
        </div>
        <div>
          <label htmlFor="signup-confirm-password" className="text-sm font-semibold">
            Confirm password
          </label>
          <input
            id="signup-confirm-password"
            name="confirmPassword"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={inputClass}
            placeholder="Repeat your password"
          />
        </div>
      </div>

      <label className="flex items-start gap-2 text-sm text-coffee/75">
        <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 accent-[#b87945]" />
        <span>I agree to the platform terms and privacy policy.</span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Creating your account…" : "Create account"}
        </Button>
        <p className="text-sm text-coffee/70">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-caramel hover:underline">
            Log in
          </Link>
        </p>
      </div>

      {state.message ? (
        <p role="status" className="rounded-xl border border-beige bg-cream/70 px-3 py-2 text-sm text-coffee/80">
          {state.message}
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="text-sm font-semibold text-rose-800">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
