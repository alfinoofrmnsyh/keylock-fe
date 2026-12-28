import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { buildHomeMarkdown } from "@/lib/business-info";
import {
  CANONICAL_HOST,
  DEFAULT_LOCALE,
  LOCALES,
  SITE_URL,
  type Locale,
} from "@/lib/seo";

const LOCALE_REGEX = new RegExp(`^\\/(${LOCALES.join("|")})(\\/|$)`);
const LOCALE_HOME_REGEX = new RegExp(`^\\/(${LOCALES.join("|")})\\/?$`);
const WWW_HOST = `www.${CANONICAL_HOST}`;

// Path statis / sistem yang TIDAK boleh diberi prefix locale (/id), namun tetap di-redirect jika diakses lewat www
const STATIC_OR_SYSTEM_PATH_REGEX =
  /^\/(api(\/|$)|\.well-known(\/|$)|llms\.txt$|favicon\.ico$|robots\.txt$|sitemap\.xml$|videos\/|assets\/|images\/)/i;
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

function wantsMarkdown(request: NextRequest): boolean {
  const accept = request.headers.get("accept");
  if (!accept) return false;
  return accept.split(",").some((part) => {
    const [mediaRange, ...params] = part.trim().toLowerCase().split(";");
    if (mediaRange.trim() !== "text/markdown") return false;
    const qParam = params.find((p) => p.trim().startsWith("q="));
    if (!qParam) return true;
    const q = Number.parseFloat(qParam.trim().slice(2));
    return Number.isNaN(q) ? true : q > 0;
  });
}

function buildDiscoveryLinkHeader(locale: Locale): string {
  return [
    `<${SITE_URL}/llms.txt>; rel="describedby"; type="text/plain"`,
    `<${SITE_URL}/${locale}>; rel="alternate"; type="text/markdown"`,
  ].join(", ");
}

function appendVaryAccept(headers: Headers): void {
  const existing = headers.get("vary");
  if (!existing) {
    headers.set("Vary", "Accept");
    return;
  }
  const tokens = existing
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes("accept")) {
    headers.set("Vary", `${existing}, Accept`);
  }
}

function createMarkdownResponse(locale: Locale): NextResponse {
  const markdown = buildHomeMarkdown(locale);
  return new NextResponse(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      Link: buildDiscoveryLinkHeader(locale),
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hostname = getRequestHostname(request);
  const isWwwHost = hostname === WWW_HOST;
  const isStaticOrSystem =
    STATIC_OR_SYSTEM_PATH_REGEX.test(pathname) || STATIC_FILE_EXT_REGEX.test(pathname);
  const pathnameHasLocale = LOCALE_REGEX.test(pathname);

  if (isWwwHost) {
    // Static/system files (/sitemap.xml, /robots.txt, /llms.txt, /.well-known/*, /favicon.ico, aset):
    // 301 langsung ke non-www tanpa prefix locale
    if (isStaticOrSystem) {
      return NextResponse.redirect(new URL(`${pathname}${search}`, SITE_URL), 301);
    }

    // Halaman biasa & URL bertitik (mis. /products/forklift/model-3.5-ton): 301 1 lompatan ke non-www + locale
    const targetPathname = pathnameHasLocale
      ? pathname
      : pathname === "/"
        ? `/${DEFAULT_LOCALE}`
        : `/${DEFAULT_LOCALE}${pathname}`;

    const redirectRes = NextResponse.redirect(new URL(`${targetPathname}${search}`, SITE_URL), 301);
    if (pathname === "/" || LOCALE_HOME_REGEX.test(pathname)) {
      const match = pathname.match(LOCALE_HOME_REGEX);
      const locale = (match?.[1] as Locale | undefined) ?? DEFAULT_LOCALE;
      redirectRes.headers.set("Link", buildDiscoveryLinkHeader(locale));
      appendVaryAccept(redirectRes.headers);
    }
    return redirectRes;
  }

  if (isStaticOrSystem) {
    return NextResponse.next();
  }

  // Root homepage "/" — dukung Markdown content negotiation & RFC 8288 Link header
  if (pathname === "/") {
    if (wantsMarkdown(request)) {
      return createMarkdownResponse(DEFAULT_LOCALE);
    }

    const targetPathname = `/${DEFAULT_LOCALE}`;
    const redirectRes =
      hostname === CANONICAL_HOST
        ? NextResponse.redirect(new URL(`${targetPathname}${search}`, SITE_URL), 301)
        : (() => {
            const url = request.nextUrl.clone();
            url.pathname = targetPathname;
            return NextResponse.redirect(url, 301);
          })();

    redirectRes.headers.set("Link", buildDiscoveryLinkHeader(DEFAULT_LOCALE));
    appendVaryAccept(redirectRes.headers);
    return redirectRes;
  }

  if (!pathnameHasLocale) {
    const targetPathname = `/${DEFAULT_LOCALE}${pathname}`;

    if (hostname === CANONICAL_HOST) {
      return NextResponse.redirect(new URL(`${targetPathname}${search}`, SITE_URL), 301);
    }

    const url = request.nextUrl.clone();
    url.pathname = targetPathname;
    return NextResponse.redirect(url, 301);
  }

  // Localized homepage (/id, /en, /zh-Hans) — Markdown content negotiation + RFC 8288 Link header
  const localeHomeMatch = pathname.match(LOCALE_HOME_REGEX);
  if (localeHomeMatch) {
    const locale = localeHomeMatch[1] as Locale;
    if (wantsMarkdown(request)) {
      return createMarkdownResponse(locale);
    }

    const response = NextResponse.next();
    response.headers.set("Link", buildDiscoveryLinkHeader(locale));
    appendVaryAccept(response.headers);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
