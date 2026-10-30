import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";
import { isLocale } from "@/lib/locales";

const LANG_COOKIE = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const langQuery = request.nextUrl.searchParams.get("lang");
  const segment = pathname.split("/")[1] ?? "";
  const pathLocale = isLocale(segment) && pathname === `/${segment}` ? segment : null;
  const cookieLocale = request.cookies.get("ae_lang")?.value;
  const locale = pathLocale || (isLocale(langQuery) ? langQuery : null);

  const requestHeaders = new Headers(request.headers);
  if (locale) requestHeaders.set("x-ae-lang", locale);

  const isLogin = pathname === "/admin/login" || pathname === "/api/admin/login";
  const needsAuth = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  if (needsAuth && !isLogin) {
    const ok = await verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value);
    if (!ok) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
  }

  if (pathname === "/") {
    const preferred = isLocale(langQuery) ? langQuery : isLocale(cookieLocale) ? cookieLocale : "en";
    const url = request.nextUrl.clone();
    url.pathname = `/${preferred}`;
    url.searchParams.delete("lang");
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  if (pathLocale) response.cookies.set("ae_lang", pathLocale, LANG_COOKIE);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|images/|uploads/).*)"],
};
