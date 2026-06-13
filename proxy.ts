import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const DASHBOARD_ROLES = ["admin", "operator", "kadus"];

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isDashboard = path.startsWith("/admin") || path.startsWith("/warga");
  const isAuthPage =
    path.startsWith("/auth/login") || path.startsWith("/auth/register");

  // Redirect sambil mempertahankan cookie sesi yang baru di-refresh
  const redirectTo = (to: string) => {
    const redirect = NextResponse.redirect(new URL(to, request.url));
    response.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie);
    });
    return redirect;
  };

  if (!user) {
    if (isDashboard) {
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("redirect", path);
      return redirectTo(loginUrl.toString());
    }
    return response;
  }

  // Hanya query role saat dibutuhkan (rute dashboard / halaman auth)
  if (isDashboard || isAuthPage) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    const role = profile?.role ?? "warga";
    const dashboardHome = DASHBOARD_ROLES.includes(role) ? "/admin" : "/warga";

    // Sudah login → halaman login/daftar dialihkan ke dashboard sesuai role
    if (isAuthPage) return redirectTo(dashboardHome);
    if (path.startsWith("/admin") && !DASHBOARD_ROLES.includes(role)) {
      return redirectTo("/warga");
    }
    if (path.startsWith("/warga") && role !== "warga") {
      return redirectTo("/admin");
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
