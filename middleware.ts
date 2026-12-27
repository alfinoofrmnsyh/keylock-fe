import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CANONICAL_HOST, DEFAULT_LOCALE, LOCALES, SITE_URL } from "@/lib/seo";

const LOCALE_REGEX = new RegExp(`^\\/(${LOCALES.join("|")})(\\/|$)`);
const WWW_HOST = `www.${CANONICAL_HOST}`;

function getRequestHostname(request: NextRequest): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const rawHost = (forwardedHost || request.headers.get("host") || request.nextUrl.host || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  return rawHost.replace(/:\d+$/, "");
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hostname = getRequestHostname(request);
  const isWwwHost = hostname === WWW_HOST;
  const pathnameHasLocale = LOCALE_REGEX.test(pathname);

  // Hitung target path (tambahkan defaultLocale jika belum ada) agar www + tanpa locale
  // selesai dalam SATU lompatan permanen (301) sambil mempertahankan path & query string.
  const targetPathname = pathnameHasLocale
    ? pathname
    : pathname === "/"
      ? `/${DEFAULT_LOCALE}`
      : `/${DEFAULT_LOCALE}${pathname}`;

  if (isWwwHost) {
    // Gunakan SITE_URL kanonik (non-www) secara eksplisit agar tidak memicu loop di belakang hCDN/reverse proxy
    const targetUrl = new URL(`${targetPathname}${search}`, SITE_URL);
    return NextResponse.redirect(targetUrl, 301);
  }

  if (!pathnameHasLocale) {
    // Jika diakses lewat domain produksi (keylockindonesia.com), gunakan SITE_URL agar Location tidak bocor localhost/http
    if (hostname === CANONICAL_HOST) {
      return NextResponse.redirect(new URL(`${targetPathname}${search}`, SITE_URL), 301);
    }
    const url = request.nextUrl.clone();
    url.pathname = targetPathname;
    return NextResponse.redirect(url, 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|videos|assets|.*\\..*).*)"],
};
