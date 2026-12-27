import { cache } from "react";
import type { Metadata } from "next";
import { fetchApiJson } from "@/lib/api";
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  truncateDescription,
  type Locale,
} from "@/lib/seo";
import { AboutClient } from "./about-client";

export const dynamic = "force-dynamic";

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

interface AboutApiResponse {
  status?: string;
  data?: {
    title?: string;
    description?: string;
    vision_desc?: string;
    [key: string]: unknown;
  };
}

const ABOUT_METADATA_FALLBACK: Record<Locale, { title: string; description: string }> = {
  id: {
    title: "Tentang Kami | PT Key Lock Indonesia",
    description:
      "Profil PT Key Lock Indonesia di Karawang, penyedia layanan sewa forklift, forklift elektrik, scissor lift, material handling, dan industrial tools.",
  },
  en: {
    title: "About Us | PT Key Lock Indonesia",
    description:
      "Company profile of PT Key Lock Indonesia in Karawang, providing forklift rental, electric forklifts, scissor lifts, material handling, and industrial tools.",
  },
  "zh-Hans": {
    title: "关于我们 | PT Key Lock Indonesia",
    description:
      "了解位于加拉璜的 PT Key Lock Indonesia，专注叉车租赁、电动叉车、剪叉式升降机、物料搬运设备及工业工具服务。",
  },
};

const getAboutPageData = cache(async (locale: Locale) => {
  const res = await fetchApiJson<AboutApiResponse>(
    `/api/about?locale=${encodeURIComponent(locale)}`,
    { timeoutMs: 3500 }
  );

  if (!res.ok || !res.data?.data) {
    console.error(`[AboutPage] Server fetch failed for locale="${locale}":`, res.error);
    return null;
  }

  return res.data.data;
});

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const aboutData = await getAboutPageData(locale);
  const fallback = ABOUT_METADATA_FALLBACK[locale];

  const apiTitle = typeof aboutData?.title === "string" ? aboutData.title.trim() : "";
  const title = apiTitle ? `${apiTitle} | Keylock Indonesia` : fallback.title;
  const rawDesc =
    (typeof aboutData?.description === "string" && aboutData.description) ||
    (typeof aboutData?.vision_desc === "string" && aboutData.vision_desc) ||
    "";
  const description = rawDesc ? truncateDescription(rawDesc, 158) : fallback.description;
  const alternates = buildAlternates(locale, "/about");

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

export default async function AboutPage({ params }: AboutPageProps) {
  const resolvedParams = await params;
  const locale = normalizeLocale(resolvedParams?.locale);
  const aboutData = await getAboutPageData(locale);

  return (
    <main className="min-h-screen bg-white pt-20">
      <AboutClient locale={locale} initialData={aboutData} />
    </main>
  );
}
