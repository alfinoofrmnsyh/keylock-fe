import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowLeft, Calendar, User } from "lucide-react"
import { fetchApiJson, getLocalizedField, resolveImageUrl } from "@/lib/api"
import { sanitizeHtml } from "@/lib/sanitize"
import type { ArticleApiItem } from "../articles-client"

export const dynamic = "force-dynamic"

interface ArticleDetailResponse {
  status?: string
  data?: ArticleApiItem | null
}

function formatDate(iso?: string | null, locale: string = "id"): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const loc = locale === "en" ? "en-US" : locale === "zh-Hans" ? "zh-CN" : "id-ID"
  return d.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" })
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale = "id", slug } = await params
  const res = await fetchApiJson<ArticleDetailResponse>(
    `/api/articles/${encodeURIComponent(slug)}`,
    { timeoutMs: 4000, headers: { "X-Locale": locale } }
  )

  if (!res.ok || !res.data?.data) {
    return notFound()
  }

  const article = res.data.data
  const title = getLocalizedField(article.title, locale)
  const excerpt = getLocalizedField(article.excerpt, locale)
  const rawContent = getLocalizedField(article.content, locale)
  const safeContent = sanitizeHtml(rawContent)
  const dateText = formatDate(article.published_at, locale)

  const backLabel =
    locale === "en"
      ? "Back to Articles"
      : locale === "zh-Hans"
      ? "返回文章列表"
      : "Kembali ke Daftar Artikel"

  return (
    <main className="min-h-screen bg-slate-50 pt-28 pb-24">
      <article className="mx-auto max-w-4xl px-6">
        <Link
          href={`/${locale}/articles`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-[#0c1a30] transition-colors"
        >
          <ArrowLeft className="size-4" />
          {backLabel}
        </Link>

        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          {article.image_url && (
            <div className="relative aspect-[16/9] w-full bg-slate-900">
              <Image
                src={resolveImageUrl(article.image_url)}
                alt={title}
                fill
                className="object-cover"
                priority
                unoptimized
              />
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
              {article.category && (
                <span className="rounded-full bg-amber-400 px-3 py-1 font-bold text-[#0c1a30]">
                  {article.category}
                </span>
              )}
              {dateText && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="size-3.5 text-amber-500" />
                  {dateText}
                </span>
              )}
              {article.author && (
                <span className="inline-flex items-center gap-1">
                  <User className="size-3.5 text-slate-400" />
                  {article.author}
                </span>
              )}
            </div>

            <h1 className="mt-4 font-heading text-2xl sm:text-4xl font-extrabold leading-tight text-[#0c1a30]">
              {title}
            </h1>

            {excerpt && (
              <p className="mt-4 text-base leading-relaxed text-slate-600 border-l-4 border-amber-400 pl-4">
                {excerpt}
              </p>
            )}

            <div
              className="mt-8 space-y-4 text-slate-700 leading-relaxed [&_h2]:mt-6 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-[#0c1a30] [&_h3]:mt-5 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-[#0c1a30] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_strong]:text-[#0c1a30]"
              dangerouslySetInnerHTML={{ __html: safeContent }}
            />
          </div>
        </div>
      </article>
    </main>
  )
}
