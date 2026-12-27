"use client"

import { useEffect, useState } from "react"

export interface HomepageCmsData {
  hero_section?: any
  about_section?: any
  service_section?: any
  advantages_section?: any
  products_section?: any
  workflow_section?: any
  testimonials_section?: any
  coverage_section?: any
  faq_section?: any
  cta_section?: any
  footer_section?: any
}

const homepageCache = new Map<string, HomepageCmsData>()
const inFlight = new Map<string, Promise<HomepageCmsData | null>>()

async function fetchHomepageClient(locale: string): Promise<HomepageCmsData | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
  if (!apiUrl) return null

  try {
    const res = await fetch(`${apiUrl}/api/homepage?locale=${encodeURIComponent(locale)}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
      headers: {
        Accept: "application/json",
        "X-Locale": locale,
      },
    })

    if (!res.ok) return null
    const json = await res.json()
    if (json?.status === "success" && json?.data) {
      return json.data as HomepageCmsData
    }
  } catch (err) {
    console.error("Gagal memuat data homepage CMS:", err)
  }
  return null
}

export function useHomepage(locale: string = "id", initialData?: HomepageCmsData | null) {
  const [data, setData] = useState<HomepageCmsData | null>(() => {
    if (initialData) {
      homepageCache.set(locale, initialData)
      return initialData
    }
    return homepageCache.get(locale) || null
  })

  useEffect(() => {
    let mounted = true

    if (initialData) {
      homepageCache.set(locale, initialData)
      setData(initialData)
      return
    }

    let promise = inFlight.get(locale)
    if (!promise) {
      promise = fetchHomepageClient(locale)
        .then((result) => {
          if (result) {
            homepageCache.set(locale, result)
          }
          return result
        })
        .finally(() => {
          inFlight.delete(locale)
        })
      inFlight.set(locale, promise)
    }

    promise.then((result) => {
      if (mounted && result) {
        setData(result)
      }
    })

    return () => {
      mounted = false
    }
  }, [locale, initialData])

  return data
}
