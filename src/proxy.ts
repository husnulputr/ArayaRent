import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const EDGE_AUTH_TIMEOUT_MS = 2500;

async function getUserWithTimeout(supabase: any): Promise<any | null> {
  try {
    const result = await Promise.race([
      supabase.auth.getUser(),
      new Promise<{ data: { user: null }; timedOut: boolean }>((resolve) =>
        setTimeout(() => resolve({ data: { user: null }, timedOut: true }), EDGE_AUTH_TIMEOUT_MS)
      ),
    ]);
    return result?.data?.user || null;
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Only guard /admin routes
  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const isLoginPage = pathname === "/admin/login" || pathname === "/admin/reset-password";
  const allCookies = request.cookies.getAll();
  const hasSupabaseCookie = allCookies.some(
    (c) => c.name.startsWith("sb-") && c.name.includes("auth-token")
  );
  const customToken = request.cookies.get("arayarent_admin_token")?.value;
  const hasCustomToken = Boolean(customToken && customToken.trim() !== "");

  // Fast path: no auth cookies at all -> skip remote Supabase lookup completely (prevents Edge 504 timeouts)
  if (!hasSupabaseCookie && !hasCustomToken) {
    if (isLoginPage) {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();

  const isValidUrl = Boolean(
    supabaseUrl &&
      (supabaseUrl.startsWith("https://") || supabaseUrl.startsWith("http://")) &&
      !supabaseUrl.includes("your-project.supabase.co")
  );
  const isLive = Boolean(isValidUrl && supabaseAnonKey && supabaseAnonKey !== "");

  if (isLive && hasSupabaseCookie) {
    let response = NextResponse.next({
      request: {
        headers: request.headers,
      },
    });

    try {
      const supabase = createServerClient(supabaseUrl!, supabaseAnonKey!, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = NextResponse.next({
              request,
            });
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      });

      const user = await getUserWithTimeout(supabase);
      const isAuthenticated = Boolean(user || hasCustomToken);

      if (!isLoginPage && !isAuthenticated) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin/login";
        return NextResponse.redirect(url);
      }

      if (isLoginPage && user) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin/dashboard";
        return NextResponse.redirect(url);
      }

      return response;
    } catch {
      // Never 504 on Edge if Supabase fails: allow /admin/login or defer check to client AdminShell
      if (isLoginPage || hasCustomToken) {
        return NextResponse.next();
      }
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
  }

  // Fallback when using custom session token / standalone mode
  if (!isLoginPage && !hasCustomToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }

  if (isLoginPage && !isLive && hasCustomToken) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/dashboard";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
