import { fetchApiJson } from "@/lib/api"
import { GalleryClient, type GalleryApiItem } from "./gallery-client"

export const dynamic = "force-dynamic"

interface GalleryApiResponse {
  status?: string
  data?: GalleryApiItem[]
}

export default async function GalleryPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale = "id" } = await params
  const res = await fetchApiJson<GalleryApiResponse>("/api/galleries", {
    timeoutMs: 4000,
    headers: { "X-Locale": locale },
  })

  const items = res.ok && Array.isArray(res.data?.data) ? res.data.data : []

  return <GalleryClient locale={locale} initialItems={items} />
}
