import type { MetadataRoute } from "next";
import { getApiBaseUrl } from "@/lib/api";
import {
  DEFAULT_LOCALE,
  getAvailableArticleLocales,
  LOCALES,
  SITE_URL,
  type Locale,
} from "@/lib/seo";

export const revalidate = 3600;

interface CategoryItem {
  slug?: string;
  updated_at?: string | null;
}

interface ProductItem {
  slug?: string;
  category_slug?: string;
  updated_at?: string | null;
}

interface GalleryItem {
  id?: number;
  status?: boolean;
  updated_at?: string | null;
}

interface ArticleItem {
  slug?: string;
  title?: Record<string, string> | string | null;
  content?: Record<string, string> | string | null;
  is_published?: boolean;
  published_at?: string | null;
  updated_at?: string | null;
}

interface PaginatedLikeResponse<T> {
  status?: string;
  data?: T[];
  last_page?: number;
  meta?: {
    last_page?: number;
  };
}

function normalizeSegment(value?: string | null): string {
  return (value ?? "").trim().replace(/^\/+|\/+$/g, "");
}

function parseValidDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function getSitemapApiBaseUrl(): string {
  const baseUrl = (process.env.API_URL?.trim() || getApiBaseUrl()).replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("[sitemap] API_URL / NEXT_PUBLIC_API_URL is not configured.");
  }
  return baseUrl;
}

async function fetchSitemapJson<T>(path: string): Promise<T> {
  const baseUrl = getSitemapApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const res = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: "application/json",
      "X-Locale": DEFAULT_LOCALE,
    },
  });

  if (!res.ok) {
    throw new Error(`[sitemap] API request failed: HTTP ${res.status} from ${url}`);
  }

  return (await res.json()) as T;
}

async function fetchAllItems<T>(path: string): Promise<T[]> {
  const firstPage = await fetchSitemapJson<T[] | PaginatedLikeResponse<T>>(path);

  if (Array.isArray(firstPage)) {
    return firstPage;
  }

  if (!firstPage || !Array.isArray(firstPage.data)) {
    throw new Error(`[sitemap] Unexpected JSON payload from ${path}`);
  }

  const items: T[] = [...firstPage.data];
  const lastPage = Number(firstPage.last_page ?? firstPage.meta?.last_page ?? 1);

  if (Number.isFinite(lastPage) && lastPage > 1) {
    const separator = path.includes("?") ? "&" : "?";
    for (let page = 2; page <= lastPage; page++) {
      const nextPage = await fetchSitemapJson<T[] | PaginatedLikeResponse<T>>(
        `${path}${separator}page=${page}`
      );
      const pageItems = Array.isArray(nextPage) ? nextPage : nextPage?.data;
      if (!Array.isArray(pageItems)) {
        throw new Error(`[sitemap] Unexpected JSON payload from ${path} (page ${page})`);
      }
      items.push(...pageItems);
    }
  }

  return items;
}

/**
 * Resilient fetch untuk endpoint CMS opsional (/api/galleries, /api/articles).
 * HANYA mengabaikan HTTP 404 (endpoint belum tersedia di backend produksi).
 * Error 5xx, status gagal lainnya, atau timeout/network error TETAP melempar error
 * agar sitemap tidak diam-diam mengembalikan daftar terpotong berstatus 200.
 */
async function fetchOptionalItems<T>(path: string): Promise<T[]> {
  const baseUrl = getSitemapApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const res = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: "application/json",
      "X-Locale": DEFAULT_LOCALE,
    },
  });

  if (res.status === 404) {
    console.warn(`[sitemap] Optional endpoint not deployed (404): ${path}`);
    return [];
  }

  if (!res.ok) {
    throw new Error(`[sitemap] Optional endpoint failed: HTTP ${res.status} from ${url}`);
  }

  const payload = (await res.json()) as T[] | PaginatedLikeResponse<T>;
  if (Array.isArray(payload)) {
    return payload;
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data;
  }

  throw new Error(`[sitemap] Unexpected JSON payload from optional endpoint ${path}`);
}

function buildLocalizedEntries(
  suffix: string,
  options: {
    changeFrequency?: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority?: number;
    lastModified?: Date;
    locales?: readonly Locale[];
  }
): MetadataRoute.Sitemap {
  const cleanSuffix = suffix ? (suffix.startsWith("/") ? suffix : `/${suffix}`) : "";
  const targetLocales =
    options.locales && options.locales.length > 0 ? options.locales : LOCALES;

  const languages: Record<string, string> = {};
  for (const loc of targetLocales) {
    languages[loc] = `${SITE_URL}/${loc}${cleanSuffix}`;
  }
  const defaultTarget = targetLocales.includes(DEFAULT_LOCALE)
    ? DEFAULT_LOCALE
    : targetLocales[0];
  languages["x-default"] = `${SITE_URL}/${defaultTarget}${cleanSuffix}`;

  return targetLocales.map((loc) => ({
    url: `${SITE_URL}/${loc}${cleanSuffix}`,
    ...(options.lastModified ? { lastModified: options.lastModified } : {}),
    ...(options.changeFrequency ? { changeFrequency: options.changeFrequency } : {}),
    ...(options.priority !== undefined ? { priority: options.priority } : {}),
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Core endpoints: fail-closed jika API inti mati/error agar tidak mengembalikan sitemap terpotong 200
  const [rawCategories, rawProducts, rawGalleries, rawArticles] = await Promise.all([
    fetchAllItems<CategoryItem>("/api/categories"),
    fetchAllItems<ProductItem>("/api/products"),
    fetchOptionalItems<GalleryItem>("/api/galleries"),
    fetchOptionalItems<ArticleItem>("/api/articles"),
  ]);

  const entries: MetadataRoute.Sitemap = [
    ...buildLocalizedEntries("", {
      changeFrequency: "weekly",
      priority: 1.0,
    }),
    ...buildLocalizedEntries("/about", {
      changeFrequency: "monthly",
      priority: 0.8,
    }),
    ...buildLocalizedEntries("/contact", {
      changeFrequency: "monthly",
      priority: 0.8,
    }),
    ...buildLocalizedEntries("/terms", {
      changeFrequency: "yearly",
      priority: 0.5,
    }),
  ];

  // /gallery: hanya dimasukkan jika ada minimal 1 item galeri aktif (hindari halaman kosong)
  const activeGalleries = rawGalleries.filter((g) => g && g.status !== false);
  if (activeGalleries.length > 0) {
    const latestGalleryDate = activeGalleries
      .map((g) => parseValidDate(g.updated_at))
      .filter((d): d is Date => Boolean(d))
      .sort((a, b) => b.getTime() - a.getTime())[0];

    entries.push(
      ...buildLocalizedEntries("/gallery", {
        changeFrequency: "weekly",
        priority: 0.7,
        lastModified: latestGalleryDate,
      })
    );
  }

  // /articles & /articles/[slug]: hanya artikel terpublikasi & bahasa yang benar-benar ada terjemahannya
  const publishedArticles = rawArticles.filter(
    (a) => a && a.is_published !== false && normalizeSegment(a.slug) !== ""
  );
  const articleLocalesWithContent = new Set<Locale>();
  const articleEntries: MetadataRoute.Sitemap = [];
  const seenArticleSlugs = new Set<string>();

  for (const article of publishedArticles) {
    const slug = normalizeSegment(article.slug);
    if (!slug || slug.includes("/") || seenArticleSlugs.has(slug)) {
      continue;
    }

    const availableLocales = getAvailableArticleLocales(article);
    if (availableLocales.length === 0) {
      continue;
    }

    seenArticleSlugs.add(slug);
    for (const loc of availableLocales) {
      articleLocalesWithContent.add(loc);
    }

    articleEntries.push(
      ...buildLocalizedEntries(`/articles/${encodeURIComponent(slug)}`, {
        changeFrequency: "monthly",
        priority: 0.7,
        lastModified: parseValidDate(article.updated_at ?? article.published_at),
        locales: availableLocales,
      })
    );
  }

  if (articleLocalesWithContent.size > 0) {
    const orderedArticleLocales = LOCALES.filter((loc) =>
      articleLocalesWithContent.has(loc)
    );
    const latestArticleDate = publishedArticles
      .map((a) => parseValidDate(a.updated_at ?? a.published_at))
      .filter((d): d is Date => Boolean(d))
      .sort((a, b) => b.getTime() - a.getTime())[0];

    entries.push(
      ...buildLocalizedEntries("/articles", {
        changeFrequency: "weekly",
        priority: 0.8,
        lastModified: latestArticleDate,
        locales: orderedArticleLocales,
      }),
      ...articleEntries
    );
  }

  const productsByCategory = new Map<string, ProductItem[]>();
  for (const product of rawProducts) {
    const categorySlug = normalizeSegment(product.category_slug);
    const productSlug = normalizeSegment(product.slug);
    if (!categorySlug || !productSlug || categorySlug.includes("/") || productSlug.includes("/")) {
      continue;
    }
    const list = productsByCategory.get(categorySlug) ?? [];
    list.push({ ...product, category_slug: categorySlug, slug: productSlug });
    productsByCategory.set(categorySlug, list);
  }

  const seenCategories = new Set<string>();
  const hasProducts = rawProducts.length > 0;

  for (const category of rawCategories) {
    const categorySlug = normalizeSegment(category.slug);
    if (!categorySlug || categorySlug.includes("/") || seenCategories.has(categorySlug)) {
      continue;
    }
    // Hindari soft-404: hanya sertakan kategori yang memiliki produk
    if (hasProducts && !productsByCategory.has(categorySlug)) {
      continue;
    }
    seenCategories.add(categorySlug);

    entries.push(
      ...buildLocalizedEntries(`/products/${encodeURIComponent(categorySlug)}`, {
        changeFrequency: "weekly",
        priority: 0.8,
        lastModified: parseValidDate(category.updated_at),
      })
    );
  }

  const seenProducts = new Set<string>();
  for (const [categorySlug, products] of productsByCategory.entries()) {
    if (!seenCategories.has(categorySlug)) {
      seenCategories.add(categorySlug);
      entries.push(
        ...buildLocalizedEntries(`/products/${encodeURIComponent(categorySlug)}`, {
          changeFrequency: "weekly",
          priority: 0.8,
        })
      );
    }

    for (const product of products) {
      const productSlug = product.slug!;
      const key = `${categorySlug}/${productSlug}`;
      if (seenProducts.has(key)) {
        continue;
      }
      seenProducts.add(key);

      entries.push(
        ...buildLocalizedEntries(
          `/products/${encodeURIComponent(categorySlug)}/${encodeURIComponent(productSlug)}`,
          {
            changeFrequency: "monthly",
            priority: 0.7,
            lastModified: parseValidDate(product.updated_at),
          }
        )
      );
    }
  }

  return entries;
}
