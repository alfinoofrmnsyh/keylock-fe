"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SectionHeading } from "./reveal"
import MagicBento from "./MagicBento"

const CONTENT_DICTIONARY: Record<
  string,
  {
    badge: string
    title: string
    description: string
  }
> = {
  id: {
    badge: "GALERI PROJEK",
    title: "Dokumentasi Operasional & Unit Unggulan",
    description: "Eksplorasi portofolio proyek pemasangan sistem rak gudang, unit forklift, dan fasilitas penanganan material industri kami.",
  },
  en: {
    badge: "PROJECT GALLERY",
    title: "Operational Documentation & Featured Units",
    description: "Explore our portfolio of warehouse racking installation projects, forklift units, and industrial material handling facilities.",
  },
  "zh-Hans": {
    badge: "项目展厅",
    title: "运营记录与核心产品展示",
    description: "探索我们的仓库货架安装项目、叉车设备以及工业物料搬运设施的综合实力。",
  },
}

interface GallerySectionProps {
  locale?: string
  cmsData?: any
  initialGalleries?: any[]
}

function formatGalleryCards(rawData: any[], locale: string) {
  const parseLangField = (field: any) => {
    if (!field) return ""
    if (typeof field === "object") {
      return field[locale] || field["id"] || Object.values(field)[0] || ""
    }
    if (typeof field === "string") {
      try {
        const parsed = JSON.parse(field)
        return parsed[locale] || parsed["id"] || field
      } catch {
        return field
      }
    }
    return String(field)
  }

  const stripHtmlTags = (html: string) => {
    if (!html) return ""
    return html.replace(/<[^>]*>?/gm, "")
  }

  return rawData.map((item: any) => {
    let imageUrl = item.image || item.image_url || ""
    if (imageUrl && !imageUrl.startsWith("http")) {
      imageUrl = `${process.env.NEXT_PUBLIC_API_URL}/storage/${imageUrl}`
    }

    return {
      color: item.color || "#0d1b2a",
      image: imageUrl,
      label: parseLangField(item.label),
      title: parseLangField(item.title),
      description: stripHtmlTags(parseLangField(item.description)),
    }
  })
}

export function GallerySection({
  locale = "id",
  cmsData,
  initialGalleries = [],
}: GallerySectionProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [cards, setCards] = useState<Array<{ color: string; image?: string; label: string; title: string; description: string }>>(() =>
    formatGalleryCards(initialGalleries, locale)
  )

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (initialGalleries.length > 0) {
      setCards(formatGalleryCards(initialGalleries, locale))
      return
    }
    const fetchGalleries = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/galleries?home=1`,
          {
            headers: {
              "X-Locale": locale,
            },
            cache: "no-store",
          }
        )

        if (!res.ok) {
          throw new Error("Failed to fetch galleries")
        }

        const json = await res.json()
        const rawData = json.data || json
        setCards(formatGalleryCards(Array.isArray(rawData) ? rawData : [], locale))
      } catch (error) {
        console.error("Gagal memuat data galeri:", error)
      }
    }

    fetchGalleries()
  }, [locale, initialGalleries])

  const fallbackContent = CONTENT_DICTIONARY[locale] || CONTENT_DICTIONARY.id
  const currentContent = {
    badge: cmsData?.gallery_badge || fallbackContent.badge,
    title: cmsData?.gallery_title || fallbackContent.title,
    description: cmsData?.gallery_description || fallbackContent.description,
  }

  if (cards.length === 0) {
    return null
  }

  const viewAllLabel =
    locale === "en"
      ? "View All Project Gallery"
      : locale === "zh-Hans"
      ? "查看全部项目展厅"
      : "Lihat Semua Galeri Project"

  return (
    <section className="relative bg-white py-24 overflow-hidden" id="gallery">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="mx-auto max-w-6xl px-6 relative z-10">
        <SectionHeading
          eyebrow={currentContent.badge}
          title={currentContent.title}
          subtitle={currentContent.description}
        />

        <div className="mt-12">
          {isMounted ? (
            <MagicBento
              textAutoHide={true}
              enableStars={true}
              enableSpotlight={true}
              enableBorderGlow={true}
              enableTilt={true}
              enableMagnetism={true}
              clickEffect={true}
              spotlightRadius={450}
              particleCount={10}
              glowColor="251, 191, 36" 
              cardData={cards}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 bg-[#0d1b2a] p-5 text-white"
                >
                  {card.title && <h3 className="font-heading text-base font-bold">{card.title}</h3>}
                  {card.description && (
                    <p className="mt-2 text-xs text-slate-300 line-clamp-3">{card.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href={`/${locale}/gallery`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0c1a30] px-6 py-3 text-sm font-semibold text-amber-400 shadow-md transition-all hover:bg-[#152d52] hover:-translate-y-0.5"
          >
            <span>{viewAllLabel}</span>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}