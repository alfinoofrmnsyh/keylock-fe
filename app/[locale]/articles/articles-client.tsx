"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Calendar, FileText, Search, User } from "lucide-react"
import { getLocalizedField, resolveImageUrl } from "@/lib/api"

export interface ArticleApiItem {
  id: number
  slug: string
  title?: Record<string, string> | string
  excerpt?: Record<string, string> | string
  content?: Record<string, string> | string
  category?: string
  image_url?: string | null
  author?: string
  published_at?: string | null
}

const LABELS: Record<
  string,
  {
    badge: string
    title: string
    subtitle: string
    searchPlaceholder: string
    all: string
    readMore: string
    empty: string
  }
> = {
  id: {
    badge: "ARTIKEL & WAWASAN",
    title: "Artikel Industri, Forklift & Logistik Gudang",
    subtitle:
      "Panduan praktis, tips perawatan forklift, optimasi sistem racking gudang, serta pembaruan keselamatan K3 dari tim ahli Keylock Indonesia.",
    searchPlaceholder: "Cari artikel...",
    all: "Semua",
    readMore: "Baca Selengkapnya",
    empty: "Belum ada artikel yang cocok dengan pencarian Anda.",
  },
  en: {
    badge: "ARTICLES & INSIGHTS",
    title: "Industrial, Forklift & Warehouse Logistics Insights",
    subtitle:
      "Practical guides, forklift maintenance tips, warehouse racking optimization, and K3 safety insights from Keylock Indonesia specialists.",
    searchPlaceholder: "Search articles...",
    all: "All",
    readMore: "Read More",
    empty: "No articles match your search.",
  },
  "zh-Hans": {
    badge: "行业资讯与文章",
    title: "叉车、仓储货架与工业物流专栏",
    subtitle:
      "来自 Keylock Indonesia 专家团队的叉车维护指南、仓储货架空间优化方案及 K3 安全合规解读。",
    searchPlaceholder: "搜索文章...",
    all: "全部",
    readMore: "阅读全文",
    empty: "未找到符合条件的文章。",
  },
}

function formatDate(iso?: string | null, locale: string = "id"): string {
  if (!iso) return ""
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  const loc = locale === "en" ? "en-US" : locale === "zh-Hans" ? "zh-CN" : "id-ID"
  return d.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" })
}

export function ArticlesClient({
  locale,
  initialArticles,
}: {
  locale: string
  initialArticles: ArticleApiItem[]
}) {
  const [search, setSearch] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const t = LABELS[locale] || LABELS.id

  const categories = useMemo(() => {
    const set = new Set<string>()
    initialArticles.forEach((a) => {
      if (a.category) set.add(a.category)
    })
    return Array.from(set)
  }, [initialArticles])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return initialArticles.filter((a) => {
      if (selectedCategory !== "all" && a.category !== selectedCategory) return false
      if (!q) return true
      const title = getLocalizedField(a.title, locale).toLowerCase()
      const excerpt = getLocalizedField(a.excerpt, locale).toLowerCase()
      return title.includes(q) || excerpt.includes(q)
    })
  }, [initialArticles, search, selectedCategory, locale])

  return (
    <main className="min-h-screen bg-slate-50 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-700">
              <FileText className="size-3.5" />
              {t.badge}
            </span>
            <h1 className="mt-4 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0c1a30]">
              {t.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
              {t.subtitle}
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 shadow-sm outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                selectedCategory === "all"
                  ? "bg-[#0c1a30] text-amber-400 shadow-sm"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-amber-400 hover:text-[#0c1a30]"
              }`}
            >
              {t.all}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#0c1a30] text-amber-400 shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-amber-400 hover:text-[#0c1a30]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Articles Grid */}
        {filtered.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-14 text-center text-slate-500">
            {t.empty}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => {
              const title = getLocalizedField(article.title, locale)
              const excerpt = getLocalizedField(article.excerpt, locale)
              const dateText = formatDate(article.published_at, locale)

              return (
                <Link
                  key={article.id}
                  href={`/${locale}/articles/${article.slug}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br from-[#0c1a30] via-[#152d52] to-[#1e3a66]">
                    {article.image_url ? (
                      <Image
                        src={resolveImageUrl(article.image_url)}
                        alt={title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                        <FileText className="size-10 text-amber-400/80" />
                        <span className="mt-2 text-xs font-bold uppercase tracking-widest text-white/70">
                          Keylock Insights
                        </span>
                      </div>
                    )}
                    {article.category && (
                      <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-[#0c1a30]">
                        {article.category}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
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

                    <h2 className="mt-3 font-heading text-lg font-bold leading-snug text-[#0c1a30] group-hover:text-amber-600 transition-colors line-clamp-2">
                      {title}
                    </h2>

                    {excerpt && (
                      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {excerpt}
                      </p>
                    )}

                    <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0c1a30] group-hover:text-amber-600">
                      <span>{t.readMore}</span>
                      <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
