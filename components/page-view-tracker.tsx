"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { setTrackingEnabled, trackPageView } from "@/lib/analytics"

export function PageViewTracker({
  locale = "id",
  enabled = false,
}: {
  locale?: string
  enabled?: boolean
}) {
  const pathname = usePathname()

  useEffect(() => {
    setTrackingEnabled(enabled)
    if (!enabled) return
    trackPageView(locale, pathname || "/")
  }, [locale, pathname, enabled])

  return null
}
