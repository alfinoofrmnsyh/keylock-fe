"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { trackPageView } from "@/lib/analytics"

export function PageViewTracker({ locale = "id" }: { locale?: string }) {
  const pathname = usePathname()

  useEffect(() => {
    trackPageView(locale, pathname || "/")
  }, [locale, pathname])

  return null
}
