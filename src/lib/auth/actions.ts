"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { confirmationEmail } from "../email/confirmation-template";
import { isEmailConfigured } from "../email/config";
import { sendEmail } from "../email/resend";
import { hitRateLimit } from "../rate-limit";
import { getAdminEmails, sessionFromClaims } from "./claims";
import { dashboardForRole } from "./roles";
import { createSupabaseAdminClient } from "./supabase/admin";
import { getSupabaseConfig } from "./supabase/config";
import { createSupabaseServerClient } from "./supabase/server";

export interface AuthActionState {
  error?: string;
  message?: string;
}

const notConfigured =
  "Supabase Auth is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or NEXT_PUBLIC_SUPABASE_ANON_KEY) to .env.local.";

/**
 * Local development convenience. Supabase's built-in email service only allows
 * a couple of confirmation emails per hour, so a local signup can fail before
 * the account exists. When enabled, the service-role client creates the account
 * already confirmed and signs the user in, skipping the email round trip.
 * It is ignored in production builds and requires the service-role key.
 */
function devAutoConfirmEnabled() {
  return process.env.NODE_ENV !== "production" && process.env.AUTH_DEV_AUTO_CONFIRM === "true";
}

function stringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function safeNext(value: string, fallback: string) {
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

function friendlyAuthError(message: string) {
  const normalized = message.toLowerCase();
  if (normalized.includes("invalid login credentials")) return "Email or password is incorrect.";
  if (normalized.includes("email not confirmed")) return "Confirm your email address before logging in. Check your inbox.";
  if (normalized.includes("already registered")) return "An account with this email already exists. Log in instead.";
  if (normalized.includes("email rate limit") || normalized.includes("over_email_send_rate_limit")) {
    return "Supabase's built-in email service is rate-limited (2 confirmation emails per hour by default). Configure Resend (EMAIL_PROVIDER_API_KEY and EMAIL_FROM) or custom SMTP in Supabase, then try again.";
  }
  if (normalized.includes("rate limit") || normalized.includes("too many")) {
    return "Too many attempts. Wait a moment and try again.";
  }
  if (normalized.includes("password should be")) return "Choose a stronger password (at least 8 characters).";
  if (
    normalized.includes("invalid email") ||
    normalized.includes("unable to validate email") ||
    (normalized.includes("email address") && normalized.includes("invalid"))
  ) {
    return "Enter a valid email address.";
  }
  return "We could not complete that request. Try again.";
}

type SupabaseAdminClient = NonNullable<ReturnType<typeof createSupabaseAdminClient>>;

/**
 * Creates an unconfirmed account with the admin API, then sends the
 * confirmation link through Resend.
 *
 * Supabase generates and validates the token; the link points at our own
 * `/auth/callback` so delivery does not depend on Supabase's mailer or Site URL
 * settings. A failed send deletes the half-created user so the address can be
 * retried.
 */
async function signUpWithCustomEmail({
  admin,
  email,
  password,
  name,
  userMetadata,
  appMetadata,
  next,
}: {
  admin: SupabaseAdminClient;
  email: string;
  password: string;
  name: string;
  userMetadata: Record<string, unknown>;
  appMetadata: Record<string, unknown>;
  next: string;
}): Promise<AuthActionState> {
  const requestHeaders = await headers();
  const ip =
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() || requestHeaders.get("x-real-ip") || "local";
  if (
    hitRateLimit(`signup:ip:${ip}`, 10, 10 * 60_000) ||
    hitRateLimit(`signup:email:${email}`, 3, 10 * 60_000)
  ) {
    return { error: "Too many sign-up attempts. Wait a few minutes and try again." };
  }

  const redirectTo = `${appUrl()}/auth/callback?next=${encodeURIComponent(next)}`;
  const { data, error } = await admin.auth.admin.generateLink({
    type: "signup",
    email,
    password,
    options: { data: userMetadata, redirectTo },
  });

  if (error) return { error: friendlyAuthError(error.message) };

  const tokenHash = data?.properties?.hashed_token;
  const userId = data?.user?.id;
  if (!tokenHash || !userId) {
    return { error: "We could not prepare your confirmation email. Try again in a moment." };
  }

  await admin.auth.admin.updateUserById(userId, { app_metadata: appMetadata }).catch(() => undefined);

  const confirmUrl = `${appUrl()}/auth/callback?token_hash=${encodeURIComponent(tokenHash)}&type=signup&next=${encodeURIComponent(next)}`;
  const delivery = await sendEmail({ to: email, ...confirmationEmail({ name, confirmUrl }) });

  if (!delivery.delivered) {
    await admin.auth.admin.deleteUser(userId).catch(() => undefined);
    const hint =
      process.env.NODE_ENV !== "production" && delivery.error === "EMAIL_FROM_NOT_VERIFIED"
        ? " Resend rejected the sender or API key; check EMAIL_FROM and EMAIL_PROVIDER_API_KEY."
        : "";
    return { error: `We could not send the confirmation email. Try again in a moment.${hint}` };
  }

  return {
    message: "Check your inbox for the confirmation link, then open it to finish creating your account. It can take a minute to arrive; check spam if you do not see it.",
  };
}

export async function signUpAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const config = getSupabaseConfig();
  if (!config) return { error: notConfigured };

  const name = stringField(formData, "name");
  const email = stringField(formData, "email").toLowerCase();
  const password = stringField(formData, "password");
  const confirmPassword = stringField(formData, "confirmPassword");
  const role = formData.get("role") === "employer" ? "EMPLOYER" : "SEEKER";
  const companyName = stringField(formData, "companyName");
  const dashboard = dashboardForRole(role);
  const next = safeNext(stringField(formData, "next"), dashboard);

  if (name.length < 2) return { error: "Enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Password must be at least 8 characters." };
  if (password !== confirmPassword) return { error: "Passwords do not match." };
  if (formData.get("terms") !== "on") return { error: "Agree to the terms and privacy policy to continue." };
  if (role === "EMPLOYER" && companyName.length < 2) return { error: "Enter your organization name." };

  const organizationId = role === "EMPLOYER" ? crypto.randomUUID() : undefined;
  const userMetadata = {
    role,
    full_name: name,
    ...(organizationId
      ? {
          organization_id: organizationId,
          organization_name: companyName,
          organization_role: "OWNER",
        }
      : {}),
  };
  // `app_metadata` is the trusted role source and can only be written with the
  // service-role key. Without that key the role stays in user metadata, which
  // the claims mapper treats as user-editable (it can never grant admin).
  const appMetadata = {
    role,
    ...(organizationId ? { organization_id: organizationId, organization_role: "OWNER" } : {}),
  };
  const admin = createSupabaseAdminClient();

  if (devAutoConfirmEnabled()) {
    if (!admin) {
      return { error: "AUTH_DEV_AUTO_CONFIRM requires SUPABASE_SERVICE_ROLE_KEY in .env.local." };
    }

    const { error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: userMetadata,
      app_metadata: appMetadata,
    });
    if (createError) return { error: friendlyAuthError(createError.message) };

    const supabase = await createSupabaseServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) return { error: friendlyAuthError(signInError.message) };

    redirect(next);
  }

  if (admin && isEmailConfigured()) {
    return signUpWithCustomEmail({ admin, email, password, name, userMetadata, appMetadata, next });
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: userMetadata,
      emailRedirectTo: `${appUrl()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) return { error: friendlyAuthError(error.message) };

  if (data.user && admin) {
    await admin.auth.admin.updateUserById(data.user.id, { app_metadata: appMetadata }).catch(() => undefined);
  }

  if (!data.session) {
    return { message: "Check your inbox to confirm your email address, then log in." };
  }

  redirect(next);
}

export async function loginAction(_previous: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const config = getSupabaseConfig();
  if (!config) return { error: notConfigured };

  const email = stringField(formData, "email").toLowerCase();
  const password = stringField(formData, "password");

  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: friendlyAuthError(error.message) };

  const session = sessionFromClaims(
    data.user
      ? {
          sub: data.user.id,
          email: data.user.email,
          user_metadata: data.user.user_metadata,
          app_metadata: data.user.app_metadata,
        }
      : null,
    { adminEmails: getAdminEmails() },
  );

  const fallback = session ? dashboardForRole(session.role) : "/seeker/dashboard";
  redirect(safeNext(stringField(formData, "next"), fallback));
}

export async function logoutAction() {
  if (getSupabaseConfig()) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.signOut();
    } catch {
      // The redirect below still clears the local page state.
    }
  }
  redirect("/login");
}
