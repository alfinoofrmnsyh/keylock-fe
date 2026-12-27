import type { MetadataRoute } from "next";
import { getApiBaseUrl } from "@/lib/api";

export const revalidate = 3600;

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://keylockindonesia.com"
).replace(/\/+$/, "");

const LOCALES = ["id", "en", "zh-Hans"] as const;
const DEFAULT_LOCALE = "id";

interface CategoryItem {
  slug?: string;
  updated_at?: string | null;
}

interface ProductItem {
  slug?: string;
  category_slug?: string;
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

async function fetchSitemapJson<T>(path: string): Promise<T> {
  const baseUrl = (process.env.API_URL?.trim() || getApiBaseUrl()).replace(/\/+$/, "");
  if (!baseUrl) {
    throw new Error("[sitemap] API_URL / NEXT_PUBLIC_API_URL is not configured.");
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const res = await fetch(url, {
    next: { revalidate },
    signal: AbortSignal.timeout(5000),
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

function buildLocalizedEntries(
  suffix: string,
  options: {
    changeFrequency?: MetadataRoute.Sitemap[number]["changeFrequency"];
    priority?: number;
    lastModified?: Date;
  }
): MetadataRoute.Sitemap {
  const cleanSuffix = suffix ? (suffix.startsWith("/") ? suffix : `/${suffix}`) : "";

  const languages: Record<string, string> = {};
  for (const loc of LOCALES) {
    languages[loc] = `${SITE_URL}/${loc}${cleanSuffix}`;
  }
  languages["x-default"] = `${SITE_URL}/${DEFAULT_LOCALE}${cleanSuffix}`;

  return LOCALES.map((loc) => ({
    url: `${SITE_URL}/${loc}${cleanSuffix}`,
    ...(options.lastModified ? { lastModified: options.lastModified } : {}),
    ...(options.changeFrequency ? { changeFrequency: options.changeFrequency } : {}),
    ...(options.priority !== undefined ? { priority: options.priority } : {}),
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Fail-closed: jika API mati/gagal, lempar error agar tidak mengembalikan sitemap terpotong berstatus 200
  const [rawCategories, rawProducts] = await Promise.all([
    fetchAllItems<CategoryItem>("/api/categories"),
    fetchAllItems<ProductItem>("/api/products"),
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
  ];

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
