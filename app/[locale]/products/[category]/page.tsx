import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SearchBar from "./searchbar";
import { decodeRouteParam, fetchApiJson } from "@/lib/api";
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  type Locale,
} from "@/lib/seo";
import { CategoryProductsClient, type CategoryProduct } from "./category-products-client";

interface CategoryApiItem {
  slug?: string;
  name?: string;
}

interface ProductsApiResponse {
  status?: string;
  data?: CategoryProduct[];
  current_page?: number;
  last_page?: number;
  meta?: {
    current_page?: number;
    last_page?: number;
  };
}

function formatCategoryFallback(slug: string): string {
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

async function getCategoryDisplayName(decodedCategory: string, locale: Locale): Promise<string> {
  const res = await fetchApiJson<CategoryApiItem[] | { data?: CategoryApiItem[] }>(
    "/api/categories",
    {
      timeoutMs: 3000,
      headers: { "X-Locale": locale },
    }
  );
  if (res.ok && res.data) {
    const list = Array.isArray(res.data) ? res.data : res.data.data || [];
    const matched = list.find(
      (c) => (c.slug || "").trim().toLowerCase() === decodedCategory.toLowerCase()
    );
    if (matched?.name && matched.name.trim()) {
      return matched.name.trim();
    }
  }
  return formatCategoryFallback(decodedCategory);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, category } = await params;
  const decodedCategory = decodeRouteParam(category);
  if (!decodedCategory) {
    return {};
  }

  const locale = normalizeLocale(rawLocale);
  const displayName = await getCategoryDisplayName(decodedCategory, locale);
  const title = `${displayName} | Keylock Indonesia`;
  const description =
    locale === "en"
      ? `Browse ${displayName} catalog from PT Key Lock Indonesia for industrial and warehouse operations.`
      : locale === "zh-Hans"
        ? `浏览 PT Key Lock Indonesia 的${displayName}产品目录，适用于工业与仓储作业。`
        : `Lihat katalog produk ${displayName} dari PT Key Lock Indonesia untuk kebutuhan industri dan pergudangan.`;
  const alternates = buildAlternates(locale, `/products/${encodeURIComponent(decodedCategory)}`);

  return {
    title,
    description,
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical as string,
      type: "website",
      locale: getOpenGraphLocale(locale),
    },
  };
}

async function getProductsByCategory(category: string, locale: string, query: string, page: string) {
  const qs = new URLSearchParams({
    category,
    locale,
    search: query,
    page,
  }).toString();

  const res = await fetchApiJson<ProductsApiResponse>(`/api/products?${qs}`, {
    timeoutMs: 3500,
  });

  if (!res.ok || !res.data) {
    console.error(`[CategoryPage] Server fetch failed for category="${category}", locale="${locale}":`, res.error);
    return {
      products: null as CategoryProduct[] | null,
      currentPage: 1,
      lastPage: 1,
    };
  }

  const list = Array.isArray(res.data) ? res.data : res.data.data || [];
  return {
    products: list,
    currentPage: res.data.current_page || res.data.meta?.current_page || 1,
    lastPage: res.data.last_page || res.data.meta?.last_page || 1,
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; category: string }>;
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) {
  const { locale, category } = await params;
  const decodedCategory = decodeRouteParam(category);
  if (!decodedCategory) {
    return notFound();
  }

  const resolvedSearchParams = await searchParams;
  const search = resolvedSearchParams.search || "";
  const page = resolvedSearchParams.page || "1";

  const { products, currentPage, lastPage } = await getProductsByCategory(decodedCategory, locale, search, page);

  return (
    <main className="min-h-screen bg-slate-50 pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Container Flex: Judul Kiri, SearchBar Kanan */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 capitalize">
            {decodedCategory.replace(/-/g, " ")}
          </h1>

          <Suspense fallback={<div className="w-full md:w-80 h-12 rounded-xl bg-white border-2 border-yellow-500 animate-pulse" />}>
            <SearchBar />
          </Suspense>
        </div>

        <Suspense fallback={null}>
          <CategoryProductsClient
            locale={locale}
            category={decodedCategory}
            initialProducts={products}
            initialCurrentPage={currentPage}
            initialLastPage={lastPage}
            initialSearch={search}
            initialPage={page}
          />
        </Suspense>
      </div>
    </main>
  );
}
