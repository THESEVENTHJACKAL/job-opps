"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { loginAction, type AuthActionState } from "@/lib/auth/actions";

const initialState: AuthActionState = {};

export function LoginForm({ next = "" }: { next?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);

  const inputClass = "mt-1 w-full rounded-xl border border-beige bg-white px-3 py-2 text-sm";

  return (
    <form action={formAction} className="grid gap-4" aria-label="Log in">
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <div>
        <label htmlFor="login-email" className="text-sm font-semibold">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={inputClass}
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="text-sm font-semibold">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Log in"}
      </Button>

      <p className="text-sm text-coffee/70">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-caramel hover:underline">
          Create an account
        </Link>
      </p>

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
