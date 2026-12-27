import { cache } from "react";
import { getApiBaseUrl } from "@/lib/api";
import { getAvailableArticleLocales } from "@/lib/seo";
import type { HomepageCmsData } from "@/hooks/useHomepage";

// TTL 5 menit untuk cache data katalog/navbar/homepage (tanpa perlu rebuild)
export const CATALOG_REVALIDATE_SECONDS = 300;

export interface CatalogCategory {
  slug: string;
  name: string;
  image_url?: string;
}

export interface CatalogProduct {
  id?: number | string;
  slug: string;
  category_slug?: string;
  title?: Record<string, string> | string;
  desc?: Record<string, string> | string;
  image_url?: string;
  trending?: number | boolean;
}

interface LkgEntry {
  data: unknown;
  updatedAt: number;
}

const globalForLkg = globalThis as unknown as {
  __keylockLkgCache?: Map<string, LkgEntry>;
};

function getLkgStore(): Map<string, LkgEntry> {
  if (!globalForLkg.__keylockLkgCache) {
    globalForLkg.__keylockLkgCache = new Map<string, LkgEntry>();
  }
  return globalForLkg.__keylockLkgCache;
}

interface FetchLkgResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  stale: boolean;
}

/**
 * Fetch JSON dengan Next.js Data Cache (revalidate) + Last-Known-Good (LKG) fallback.
 * - Jika API mengembalikan 5xx atau timeout saat revalidasi, data sehat terakhir
 *   dipertahankan agar konten halaman tidak tertimpa halaman kosong.
 * - Jika allow404=true dan endpoint memang 404 (belum tersedia di backend), tidak
 *   dianggap error dan mengembalikan data null.
 */
async function fetchWithLkg<T>(
  cacheKey: string,
  path: string,
  options?: {
    locale?: string;
    timeoutMs?: number;
    allow404?: boolean;
    extractList?: boolean;
  }
): Promise<FetchLkgResult<T>> {
  const baseUrl = getApiBaseUrl();
  const lkg = getLkgStore();
  const fullKey = `${baseUrl}::${cacheKey}`;

  if (!baseUrl) {
    const cached = lkg.get(fullKey);
    if (cached) {
      return { ok: true, status: 200, data: cached.data as T, stale: true };
    }
    return { ok: false, status: 0, data: null, stale: false };
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  const timeoutMs = options?.timeoutMs ?? 6000;

  try {
    const res = await fetch(url, {
      next: { revalidate: CATALOG_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: "application/json",
        ...(options?.locale ? { "X-Locale": options.locale } : {}),
      },
    });

    if (res.status === 404 && options?.allow404) {
      return { ok: false, status: 404, data: null, stale: false };
    }

    if (!res.ok) {
      const cached = lkg.get(fullKey);
      if (cached) {
        console.warn(`[catalog] HTTP ${res.status} on ${path}; serving last-known-good cache.`);
        return { ok: true, status: 200, data: cached.data as T, stale: true };
      }
      return { ok: false, status: res.status, data: null, stale: false };
    }

    const raw = await res.json();
    const extracted = options?.extractList
      ? Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
          ? raw.data
          : null
      : raw;

    if (extracted === null) {
      const cached = lkg.get(fullKey);
      if (cached) {
        console.warn(`[catalog] Unexpected payload on ${path}; serving last-known-good cache.`);
        return { ok: true, status: 200, data: cached.data as T, stale: true };
      }
      return { ok: false, status: res.status, data: null, stale: false };
    }

    lkg.set(fullKey, { data: extracted, updatedAt: Date.now() });
    return { ok: true, status: res.status, data: extracted as T, stale: false };
  } catch (err) {
    const cached = lkg.get(fullKey);
    if (cached) {
      console.warn(`[catalog] Fetch error/timeout on ${path}; serving last-known-good cache.`, err);
      return { ok: true, status: 200, data: cached.data as T, stale: true };
    }
    return { ok: false, status: 0, data: null, stale: false };
  }
}

/**
 * Menyembunyikan kategori tanpa produk berdasarkan jumlah produk dari API (bukan hardcode slug).
 * Fail-safe: jika API produk gagal, seluruh kategori tetap ditampilkan.
 */
export function filterCategoriesWithProducts(
  categories: CatalogCategory[],
  productsResult: { ok: boolean; data: CatalogProduct[] | null }
): CatalogCategory[] {
  if (!productsResult.ok || !Array.isArray(productsResult.data)) {
    return categories;
  }

  const productCounts = new Map<string, number>();
  for (const product of productsResult.data) {
    const slug = (product?.category_slug ?? "").trim().toLowerCase();
    if (!slug) continue;
    productCounts.set(slug, (productCounts.get(slug) ?? 0) + 1);
  }

  return categories.filter((cat) => {
    const slug = (cat?.slug ?? "").trim().toLowerCase();
    return slug !== "" && (productCounts.get(slug) ?? 0) > 0;
  });
}

/**
 * Probe read-only (GET /api/track) untuk mengetahui apakah endpoint tracking tersedia di backend.
 * - Backend baru (Route::post('/track')) membalas 405 Method Not Allowed -> endpoint tersedia.
 * - Backend lama tanpa /api/track membalas 404 Not Found -> jangan kirim tracking.
 */
const checkTrackingEndpointAvailable = cache(async (): Promise<boolean> => {
  if (process.env.NEXT_PUBLIC_DISABLE_ANALYTICS === "true") {
    return false;
  }

  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return false;
  }

  const lkg = getLkgStore();
  const fullKey = `${baseUrl}::track-available`;

  try {
    const res = await fetch(`${baseUrl}/api/track`, {
      method: "GET",
      next: { revalidate: CATALOG_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
      headers: { Accept: "application/json" },
    });

    if (res.status === 404) {
      lkg.set(fullKey, { data: false, updatedAt: Date.now() });
      return false;
    }

    if (res.status === 405 || res.ok) {
      lkg.set(fullKey, { data: true, updatedAt: Date.now() });
      return true;
    }

    const cached = lkg.get(fullKey);
    return cached ? Boolean(cached.data) : false;
  } catch {
    const cached = lkg.get(fullKey);
    return cached ? Boolean(cached.data) : false;
  }
});

export const getServerCategories = cache(async (locale: string) => {
  return fetchWithLkg<CatalogCategory[]>(`categories:${locale}`, "/api/categories", {
    locale,
    extractList: true,
  });
});

export const getServerProducts = cache(async (locale: string) => {
  return fetchWithLkg<CatalogProduct[]>(`products:${locale}`, "/api/products", {
    locale,
    extractList: true,
  });
});

export const getHasPublishedArticles = cache(async (locale: string): Promise<boolean> => {
  const res = await fetchWithLkg<
    Array<{
      slug?: string;
      is_published?: boolean;
      title?: Record<string, string> | string | null;
      content?: Record<string, string> | string | null;
    }>
  >(`articles:${locale}`, "/api/articles", {
    locale,
    allow404: true,
    extractList: true,
  });

  if (!res.ok || !Array.isArray(res.data)) {
    return false;
  }

  return res.data.some((article) => {
    if (!article || article.is_published === false || !article.slug?.trim()) {
      return false;
    }
    return getAvailableArticleLocales(article).length > 0;
  });
});

export const getLayoutNavigationData = cache(async (locale: string) => {
  const [categoriesRes, productsRes, hasPublishedArticles, trackingEnabled] =
    await Promise.all([
      getServerCategories(locale),
      getServerProducts(locale),
      getHasPublishedArticles(locale),
      checkTrackingEndpointAvailable(),
    ]);

  const rawCategories = (categoriesRes.ok && Array.isArray(categoriesRes.data)
    ? categoriesRes.data
    : []
  ).filter((c): c is CatalogCategory => Boolean(c?.slug && c?.name));

  const visibleCategories = filterCategoriesWithProducts(rawCategories, productsRes);

  return {
    categories: visibleCategories,
    hasPublishedArticles,
    trackingEnabled,
  };
});

export const getHomepageServerData = cache(async (locale: string) => {
  const [
    cmsRes,
    categoriesRes,
    productsRes,
    testimonialsRes,
    galleriesRes,
    partnersRes,
  ] = await Promise.all([
    fetchWithLkg<{ status?: string; data?: HomepageCmsData }>(
      `homepage:${locale}`,
      `/api/homepage?locale=${encodeURIComponent(locale)}`,
      { locale, allow404: true }
    ),
    getServerCategories(locale),
    getServerProducts(locale),
    fetchWithLkg<any[]>(`testimonials:${locale}`, "/api/testimonials", {
      locale,
      extractList: true,
    }),
    fetchWithLkg<any[]>(`galleries-home:${locale}`, "/api/galleries?home=1", {
      locale,
      extractList: true,
    }),
    fetchWithLkg<any[]>("partners", "/api/partners", {
      extractList: true,
    }),
  ]);

  const rawCategories = (categoriesRes.ok && Array.isArray(categoriesRes.data)
    ? categoriesRes.data
    : []
  ).filter((c): c is CatalogCategory => Boolean(c?.slug && c?.name));

  const visibleCategories = filterCategoriesWithProducts(rawCategories, productsRes);

  return {
    cms: cmsRes.ok && cmsRes.data?.data ? cmsRes.data.data : null,
    categories: visibleCategories,
    products: productsRes.ok && Array.isArray(productsRes.data) ? productsRes.data : [],
    testimonials:
      testimonialsRes.ok && Array.isArray(testimonialsRes.data) ? testimonialsRes.data : [],
    galleries:
      galleriesRes.ok && Array.isArray(galleriesRes.data) ? galleriesRes.data : [],
    partners: partnersRes.ok && Array.isArray(partnersRes.data) ? partnersRes.data : [],
  };
});
