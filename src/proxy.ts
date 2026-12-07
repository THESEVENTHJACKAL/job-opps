import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { allowDevFallback } from "@/lib/auth/dev";
import { getSupabaseConfig } from "@/lib/auth/supabase/config";

function isProtectedPath(pathname: string) {
  return (
    pathname === "/seeker" ||
    pathname.startsWith("/seeker/") ||
    pathname === "/employer" ||
    pathname.startsWith("/employer/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  );
}

export async function proxy(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.next();

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(config.url, config.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options));
        for (const [key, value] of Object.entries(headers)) {
          supabaseResponse.headers.set(key, value);
        }
      },
    },
  });

  // Keep this immediately after createServerClient. getClaims verifies the JWT
  // and refreshes the session cookie when needed.
  const { data } = await supabase.auth.getClaims();

  if (!data?.claims && !allowDevFallback() && isProtectedPath(request.nextUrl.pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
