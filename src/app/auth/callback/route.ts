import { NextResponse } from "next/server";
import { getAdminEmails, sessionFromClaims } from "@/lib/auth/claims";
import { dashboardForRole } from "@/lib/auth/roles";
import { getSupabaseConfig } from "@/lib/auth/supabase/config";
import { createSupabaseServerClient } from "@/lib/auth/supabase/server";

function safeNext(value: string | null, fallback: string) {
  if (!value) return fallback;
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");
  const requestedNext = url.searchParams.get("next");
  const origin = (process.env.NEXT_PUBLIC_APP_URL?.trim() || url.origin).replace(/\/$/, "");

  if (!getSupabaseConfig()) {
    return NextResponse.redirect(`${origin}/login?error=auth_not_configured`);
  }

  const supabase = await createSupabaseServerClient();
  let failed = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    failed = Boolean(error);
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    failed = Boolean(error);
  } else {
    failed = true;
  }

  if (failed) {
    return NextResponse.redirect(`${origin}/login?error=auth_callback`);
  }

  if (requestedNext) {
    return NextResponse.redirect(`${origin}${safeNext(requestedNext, "/seeker/dashboard")}`);
  }

  const { data } = await supabase.auth.getClaims();
  const session = sessionFromClaims(data?.claims, { adminEmails: getAdminEmails() });
  return NextResponse.redirect(`${origin}${session ? dashboardForRole(session.role) : "/seeker/dashboard"}`);
}
