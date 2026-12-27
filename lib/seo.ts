import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://keylockindonesia.com"
).replace(/\/+$/, "");

export const CANONICAL_HOST = (() => {
  try {
    return new URL(SITE_URL).hostname.toLowerCase();
  } catch {
    return "keylockindonesia.com";
  }
})();

export const LOCALES = ["id", "en", "zh-Hans"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "id";

export function normalizeLocale(locale?: string): Locale {
  if (locale === "en" || locale === "zh-Hans" || locale === "id") {
    return locale;
  }
  return DEFAULT_LOCALE;
}

export function getOpenGraphLocale(locale: Locale): string {
  if (locale === "en") return "en_US";
  if (locale === "zh-Hans") return "zh_CN";
  return "id_ID";
}

export function stripHtml(input?: string | null): string {
  if (!input) return "";
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function truncateDescription(input?: string | null, maxLength = 158): string {
  const clean = stripHtml(input);
  if (clean.length <= maxLength) {
    return clean;
  }
  const sliced = clean.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trimEnd()}…`;
}

/**
 * Builds self-referencing canonical and hreflang alternates for a localized route.
 * Only includes languages explicitly listed in availableLocales.
 */
export function buildAlternates(
  locale: string,
  suffix = "",
  availableLocales: readonly Locale[] = LOCALES
): NonNullable<Metadata["alternates"]> {
  const currentLocale = normalizeLocale(locale);
  const cleanSuffix = suffix ? (suffix.startsWith("/") ? suffix : `/${suffix}`) : "";

  const validLocales = availableLocales.filter((loc): loc is Locale =>
    (LOCALES as readonly string[]).includes(loc)
  );
  const langs = validLocales.length > 0 ? validLocales : LOCALES;

  const languages: Record<string, string> = {};
  for (const loc of langs) {
    languages[loc] = `${SITE_URL}/${loc}${cleanSuffix}`;
  }
  const defaultTarget = langs.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : langs[0];
  languages["x-default"] = `${SITE_URL}/${defaultTarget}${cleanSuffix}`;

  return {
    canonical: `${SITE_URL}/${currentLocale}${cleanSuffix}`,
    languages,
  };
}

/**
 * Detects which locales genuinely have a non-empty translation on an article record.
 * Avoids emitting hreflang or sitemap entries for untranslated languages.
 */
export function getAvailableArticleLocales(article: {
  title?: Record<string, string> | string | null;
  content?: Record<string, string> | string | null;
}): Locale[] {
  const hasLocalizedText = (
    field: Record<string, string> | string | null | undefined,
    loc: Locale
  ): boolean => {
    if (!field) return false;
    if (typeof field === "string") {
      return loc === DEFAULT_LOCALE && stripHtml(field).length > 0;
    }
    if (typeof field === "object") {
      const val = field[loc];
      return typeof val === "string" && stripHtml(val).length > 0;
    }
    return false;
  };

  return LOCALES.filter(
    (loc) => hasLocalizedText(article.title, loc) && hasLocalizedText(article.content, loc)
  );
}
