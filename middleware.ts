import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CANONICAL_HOST, DEFAULT_LOCALE, LOCALES, SITE_URL } from "@/lib/seo";

const LOCALE_REGEX = new RegExp(`^\\/(${LOCALES.join("|")})(\\/|$)`);
const WWW_HOST = `www.${CANONICAL_HOST}`;

// Path statis / sistem yang TIDAK boleh diberi prefix locale (/id), namun tetap di-redirect jika diakses lewat www
const STATIC_OR_SYSTEM_PATH_REGEX =
  /^\/(api(\/|$)|favicon\.ico$|robots\.txt$|sitemap\.xml$|videos\/|assets\/|images\/)/i;
const STATIC_FILE_EXT_REGEX =
  /\.(?:png|jpe?g|webp|gif|svg|ico|css|js|mjs|map|woff2?|ttf|eot|webm|mp4|pdf|txt|xml|json)$/i;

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
  const isStaticOrSystem =
    STATIC_OR_SYSTEM_PATH_REGEX.test(pathname) || STATIC_FILE_EXT_REGEX.test(pathname);
  const pathnameHasLocale = LOCALE_REGEX.test(pathname);

  if (isWwwHost) {
    // Static/system files (/sitemap.xml, /robots.txt, /favicon.ico, aset): 301 langsung ke non-www tanpa prefix locale
    if (isStaticOrSystem) {
      return NextResponse.redirect(new URL(`${pathname}${search}`, SITE_URL), 301);
    }

    // Halaman biasa & URL bertitik (mis. /products/forklift/model-3.5-ton): 301 1 lompatan ke non-www + locale
    const targetPathname = pathnameHasLocale
      ? pathname
      : pathname === "/"
        ? `/${DEFAULT_LOCALE}`
        : `/${DEFAULT_LOCALE}${pathname}`;

    return NextResponse.redirect(new URL(`${targetPathname}${search}`, SITE_URL), 301);
  }

  if (isStaticOrSystem) {
    return NextResponse.next();
  }

  if (!pathnameHasLocale) {
    const targetPathname =
      pathname === "/" ? `/${DEFAULT_LOCALE}` : `/${DEFAULT_LOCALE}${pathname}`;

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
  matcher: ["/((?!_next/static|_next/image).*)"],
};
