import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { sanitizeHtml } from "@/lib/sanitize";
import { fetchContactData, DEFAULT_CONTACTS } from "@/lib/contact";
import {
  decodeRouteParam,
  encodeRouteParamForApi,
  fetchApiJson,
  getLocalizedField,
  resolveImageUrl,
} from "@/lib/api";
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  truncateDescription,
} from "@/lib/seo";
import { ProductDetailClient, type ProductDetailData } from "./product-detail-client";

interface ProductDetailApiResponse {
  status?: string;
  data?: ProductDetailData | null;
}

const GADS_LABELS: Record<string, string> = {
  id: "8m9jCPu8sEceLCd9_xD",
  en: "8m9jCPu8sEceLCd9_xD",
  "zh-Hans": "8m9jCPu8sEceLCd9_xD",
};

const getProductDetail = cache(async (rawSlug: string, locale: string) => {
  const encodedSlug = encodeRouteParamForApi(rawSlug);
  if (!encodedSlug) {
    return { invalid: true as const, res: null };
  }

  const res = await fetchApiJson<ProductDetailApiResponse>(
    `/api/products/${encodedSlug}?locale=${encodeURIComponent(locale)}`,
    { timeoutMs: 3500 }
  );

  return { invalid: false as const, res };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, category, slug } = await params;
  const decodedCategory = decodeRouteParam(category);
  const decodedSlug = decodeRouteParam(slug);

  if (!decodedCategory || !decodedSlug) {
    return {};
  }

  const locale = normalizeLocale(rawLocale);
  const { invalid, res } = await getProductDetail(slug, locale);
  if (invalid || !res?.ok || !res.data?.data) {
    return {};
  }

  const product = res.data.data;
  const productTitle = getLocalizedField(product.title, locale) || decodedSlug;
  const rawDesc = getLocalizedField(product.desc, locale);
  const title = `${productTitle} | Keylock Indonesia`;
  const description = rawDesc
    ? truncateDescription(rawDesc, 158)
    : locale === "en"
      ? `${productTitle} specification and details from PT Key Lock Indonesia.`
      : locale === "zh-Hans"
        ? `PT Key Lock Indonesia 提供的 ${productTitle} 产品详情与参数信息。`
        : `Detail dan spesifikasi ${productTitle} dari PT Key Lock Indonesia.`;

  const canonicalCategory = product.category_slug?.trim() || decodedCategory;
  const alternates = buildAlternates(
    locale,
    `/products/${encodeURIComponent(canonicalCategory)}/${encodeURIComponent(decodedSlug)}`
  );
  const imageUrl = product.image_url ? resolveImageUrl(product.image_url, "") : "";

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
      ...(imageUrl ? { images: [{ url: imageUrl, alt: productTitle }] } : {}),
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; category: string; slug: string }>;
}) {
  const { locale, category, slug } = await params;
  const decodedCategory = decodeRouteParam(category);
  const decodedSlug = decodeRouteParam(slug);

  if (!decodedCategory || !decodedSlug) {
    return notFound();
  }

  const { invalid, res } = await getProductDetail(slug, locale);

  if (invalid || !res || res.status === 404) {
    return notFound();
  }

  let initialProduct: ProductDetailData | null = null;
  let initialSanitizedDesc: string | undefined;
  let initialContactNumber: string | null = null;

  if (res.ok && res.data?.data) {
    initialProduct = res.data.data;
    const rawDesc = getLocalizedField(initialProduct.desc, locale);
    initialSanitizedDesc = sanitizeHtml(rawDesc);

    const contactData = await fetchContactData(locale);
    initialContactNumber =
      contactData?.contact || contactData?.contact2 || contactData?.contact1 || DEFAULT_CONTACTS.contact2;
  } else if (res.ok && !res.data?.data) {
    return notFound();
  } else {
    console.error(`[ProductDetailPage] Server fetch failed for slug="${decodedSlug}", locale="${locale}":`, res.error);
  }

  const currentGadsLabel = GADS_LABELS[locale] || GADS_LABELS.id;

  return (
    <ProductDetailClient
      locale={locale}
      category={decodedCategory}
      slug={decodedSlug}
      gadsLabel={currentGadsLabel}
      initialProduct={initialProduct}
      initialSanitizedDesc={initialSanitizedDesc}
      initialContactNumber={initialContactNumber}
    />
  );
}
