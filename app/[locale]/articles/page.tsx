import { fetchApiJson } from "@/lib/api"
import { ArticlesClient, type ArticleApiItem } from "./articles-client"

export const dynamic = "force-dynamic"

interface ArticlesApiResponse {
  status?: string
  data?: ArticleApiItem[]
}

export default async function ArticlesPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale = "id" } = await params
  const res = await fetchApiJson<ArticlesApiResponse>("/api/articles", {
    timeoutMs: 4000,
    headers: { "X-Locale": locale },
  })

  const articles = res.ok && Array.isArray(res.data?.data) ? res.data.data : []

  return <ArticlesClient locale={locale} initialArticles={articles} />
}
