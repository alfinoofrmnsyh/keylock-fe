"use client"

import { useMemo, useState } from "react"
import Image from "next/image"
import { X, FolderKanban, ZoomIn } from "lucide-react"
import { getLocalizedField, resolveImageUrl } from "@/lib/api"

export interface GalleryApiItem {
  id: number
  title?: Record<string, string> | string
  description?: Record<string, string> | string
  category_slug?: string | null
  category_name?: Record<string, string> | string | null
  image_url?: string | null
  show_on_home?: boolean
}

const LABELS: Record<
  string,
  { badge: string; title: string; subtitle: string; all: string; empty: string }
> = {
  id: {
    badge: "GALERI PROJECT",
    title: "Portofolio Proyek & Dokumentasi Lapangan",
    subtitle:
      "Dokumentasi pengiriman unit forklift, instalasi sistem rak gudang, dan proyek material handling Keylock Indonesia di berbagai kawasan industri.",
    all: "Semua Project",
    empty: "Belum ada dokumentasi project untuk kategori ini.",
  },
  en: {
    badge: "PROJECT GALLERY",
    title: "Project Portfolio & Operational Documentation",
    subtitle:
      "Field documentation of forklift deliveries, warehouse racking installations, and material handling projects across Indonesia.",
    all: "All Projects",
    empty: "No project documentation found for this category.",
  },
  "zh-Hans": {
    badge: "项目展厅",
    title: "工程案例与现场运营记录",
    subtitle:
      "展示 Keylock Indonesia 在各大工业园区完成的叉车交付、重型货架安装与物料搬运项目实景。",
    all: "全部项目",
    empty: "该分类下暂无项目记录。",
  },
}

function stripHtml(text: string): string {
  return text ? text.replace(/<[^>]*>?/gm, "").trim() : ""
}

export function GalleryClient({
  locale,
  initialItems,
}: {
  locale: string
  initialItems: GalleryApiItem[]
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [lightbox, setLightbox] = useState<GalleryApiItem | null>(null)

  const t = LABELS[locale] || LABELS.id

  const categories = useMemo(() => {
    const map = new Map<string, string>()
    initialItems.forEach((item) => {
      if (item.category_slug) {
        const label = getLocalizedField(item.category_name, locale) || item.category_slug
        map.set(item.category_slug, label)
      }
    })
    return Array.from(map.entries()).map(([slug, name]) => ({ slug, name }))
  }, [initialItems, locale])

  const filtered = useMemo(() => {
    if (selectedCategory === "all") return initialItems
    return initialItems.filter((item) => item.category_slug === selectedCategory)
  }, [initialItems, selectedCategory])

  return (
    <main className="min-h-screen bg-slate-50 pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-6">
        {/* Header */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/15 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-700">
            <FolderKanban className="size-3.5" />
            {t.badge}
          </span>
          <h1 className="mt-4 font-heading text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0c1a30]">
            {t.title}
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-slate-600">
            {t.subtitle}
          </p>
        </div>

        {/* Category Filters */}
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
              {t.all} ({initialItems.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selectedCategory === cat.slug
                    ? "bg-[#0c1a30] text-amber-400 shadow-sm"
                    : "bg-white text-slate-600 border border-slate-200 hover:border-amber-400 hover:text-[#0c1a30]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        {filtered.length === 0 ? (
          <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-14 text-center text-slate-500">
            {t.empty}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => {
              const title = getLocalizedField(item.title, locale)
              const desc = stripHtml(getLocalizedField(item.description, locale))
              const catLabel = getLocalizedField(item.category_name, locale)
              const imgSrc = resolveImageUrl(item.image_url)

              return (
                <article
                  key={item.id}
                  onClick={() => setLightbox(item)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <Image
                      src={imgSrc}
                      alt={title || "Keylock Project"}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      unoptimized
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c1a30]/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-[#0c1a30] shadow-md">
                        <ZoomIn className="size-4" />
                      </span>
                    </div>
                    {catLabel && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#0c1a30]/85 px-3 py-1 text-[11px] font-semibold text-amber-400 backdrop-blur-sm">
                        {catLabel}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-heading text-base font-bold text-[#0c1a30] line-clamp-2 group-hover:text-amber-600 transition-colors">
                      {title}
                    </h2>
                    {desc && (
                      <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
                        {desc}
                      </p>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[999] flex items-center justify-center bg-[#0b1628]/85 p-4 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#0c1a30]/80 text-white hover:bg-[#0c1a30] cursor-pointer"
            >
              <X className="size-5" />
            </button>
            <div className="relative aspect-[16/10] w-full bg-slate-900">
              <Image
                src={resolveImageUrl(lightbox.image_url)}
                alt={getLocalizedField(lightbox.title, locale) || "Project"}
                fill
                className="object-contain"
                unoptimized
              />
            </div>
            <div className="p-6">
              {getLocalizedField(lightbox.category_name, locale) && (
                <span className="inline-block rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-800 mb-2">
                  {getLocalizedField(lightbox.category_name, locale)}
                </span>
              )}
              <h3 className="font-heading text-xl font-bold text-[#0c1a30]">
                {getLocalizedField(lightbox.title, locale)}
              </h3>
              {stripHtml(getLocalizedField(lightbox.description, locale)) && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {stripHtml(getLocalizedField(lightbox.description, locale))}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
