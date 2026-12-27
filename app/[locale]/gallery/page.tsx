import type { Metadata } from "next"
import { fetchApiJson } from "@/lib/api"
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  type Locale,
} from "@/lib/seo"
import { GalleryClient, type GalleryApiItem } from "./gallery-client"

export const dynamic = "force-dynamic"

interface GalleryApiResponse {
  status?: string
  data?: GalleryApiItem[]
}

const GALLERY_METADATA: Record<Locale, { title: string; description: string }> = {
  id: {
    title: "Galeri Project | Keylock Indonesia",
    description:
      "Dokumentasi pengiriman unit forklift, scissor lift, dan proyek material handling PT Key Lock Indonesia di kawasan industri.",
  },
  en: {
    title: "Project Gallery | Keylock Indonesia",
    description:
      "Field documentation of forklift deliveries, scissor lifts, and material handling projects by PT Key Lock Indonesia.",
  },
  "zh-Hans": {
    title: "项目展厅 | Keylock Indonesia",
    description:
      "展示 PT Key Lock Indonesia 的叉车交付、升降设备与工业物料搬运项目现场实景。",
  },
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = normalizeLocale(rawLocale)
  const meta = GALLERY_METADATA[locale]
  const alternates = buildAlternates(locale, "/gallery")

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

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: rawLocale } = await params
  const locale = normalizeLocale(rawLocale)
  const res = await fetchApiJson<GalleryApiResponse>("/api/galleries", {
    timeoutMs: 4000,
    headers: { "X-Locale": locale },
  })

  const items = res.ok && Array.isArray(res.data?.data) ? res.data.data : []

  return <GalleryClient locale={locale} initialItems={items} />
}
