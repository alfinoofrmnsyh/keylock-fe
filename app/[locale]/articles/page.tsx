import type { Metadata } from "next"
import { fetchApiJson } from "@/lib/api"
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  type Locale,
} from "@/lib/seo"
import { ArticlesClient, type ArticleApiItem } from "./articles-client"

export const dynamic = "force-dynamic"

interface ArticlesApiResponse {
  status?: string
  data?: ArticleApiItem[]
}

const ARTICLES_METADATA: Record<Locale, { title: string; description: string }> = {
  id: {
    title: "Artikel Industri & Forklift | Keylock Indonesia",
    description:
      "Artikel dan panduan praktis seputar forklift, material handling, dan operasional gudang dari PT Key Lock Indonesia.",
  },
  en: {
    title: "Industrial & Forklift Articles | Keylock Indonesia",
    description:
      "Practical guides and articles on forklifts, material handling, and warehouse operations from PT Key Lock Indonesia.",
  },
  "zh-Hans": {
    title: "叉车与工业物流文章 | Keylock Indonesia",
    description:
      "来自 PT Key Lock Indonesia 的叉车选型、物料搬运与仓储运营实用文章与指南。",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = normalizeLocale(rawLocale)
  const meta = ARTICLES_METADATA[locale]
  const alternates = buildAlternates(locale, "/articles")

  return {
    title: meta.title,
    description: meta.description,
    alternates,
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: alternates.canonical as string,
      type: "website",
      locale: getOpenGraphLocale(locale),
    },
  }
}

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = normalizeLocale(rawLocale)
  const res = await fetchApiJson<ArticlesApiResponse>("/api/articles", {
    timeoutMs: 4000,
    headers: { "X-Locale": locale },
  })

  const articles = res.ok && Array.isArray(res.data?.data) ? res.data.data : []

  return <ArticlesClient locale={locale} initialArticles={articles} />
}
