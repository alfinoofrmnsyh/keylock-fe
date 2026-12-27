"use client"

export interface ButtonTrackPayload {
  eventName: string
  buttonLabel: string
  targetType?: string
  targetId?: string | number
  targetTitle?: string
  locale?: string
}

function getApiUrl(): string {
  return (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/+$/, "")
}

function getAttributionParams(): {
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  gclid?: string
  referrer?: string
} {
  if (typeof window === "undefined") return {}

  const params = new URLSearchParams(window.location.search)
  const utm_source = params.get("utm_source") || undefined
  const utm_medium = params.get("utm_medium") || undefined
  const utm_campaign = params.get("utm_campaign") || undefined
  const gclid = params.get("gclid") || undefined
  const referrer = document.referrer || undefined

  // Simpan UTM/gclid pertama di sessionStorage agar tetap terbaca saat user klik tombol di halaman lain
  try {
    if (utm_source || utm_medium || utm_campaign || gclid) {
      sessionStorage.setItem(
        "keylock_utm",
        JSON.stringify({ utm_source, utm_medium, utm_campaign, gclid })
      )
    } else {
      const saved = sessionStorage.getItem("keylock_utm")
      if (saved) {
        const parsed = JSON.parse(saved)
        return {
          utm_source: parsed.utm_source,
          utm_medium: parsed.utm_medium,
          utm_campaign: parsed.utm_campaign,
          gclid: parsed.gclid,
          referrer,
        }
      }
    }
  } catch {
    // Ignore storage quota / private mode errors
  }

  return { utm_source, utm_medium, utm_campaign, gclid, referrer }
}

let trackingRuntimeEnabled = false

export function setTrackingEnabled(enabled: boolean): void {
  trackingRuntimeEnabled = enabled
}

function sendTrackPayload(body: Record<string, unknown>): void {
  if (typeof window === "undefined") return
  if (process.env.NEXT_PUBLIC_DISABLE_ANALYTICS === "true") return
  if (!trackingRuntimeEnabled) return
  const apiUrl = getApiUrl()
  if (!apiUrl) return

  const url = `${apiUrl}/api/track`
  const json = JSON.stringify(body)

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([json], { type: "text/plain;charset=UTF-8" })
      const sent = navigator.sendBeacon(url, blob)
      if (sent) return
    }

    fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: json,
      keepalive: true,
    })
      .then((res) => {
        if (res.status === 404) {
          trackingRuntimeEnabled = false
        }
      })
      .catch(() => {})
  } catch {
    // Analytics must never break UX
  }
}

let lastTrackedPath = ""
let lastTrackedAt = 0

export function trackPageView(locale: string, pagePath?: string): void {
  if (typeof window === "undefined") return
  const path = pagePath || window.location.pathname || "/"
  const now = Date.now()

  // Prevent React StrictMode double-firing within 1.5s for the exact same route
  if (path === lastTrackedPath && now - lastTrackedAt < 1500) {
    return
  }
  lastTrackedPath = path
  lastTrackedAt = now

  const attribution = getAttributionParams()

  sendTrackPayload({
    event_type: "page_view",
    event_name: "page_view",
    page_path: path,
    locale: locale || "id",
    ...attribution,
  })
}

export function trackButtonClick(payload: ButtonTrackPayload): void {
  if (typeof window === "undefined") return
  const path = window.location.pathname || "/"
  const attribution = getAttributionParams()

  sendTrackPayload({
    event_type: "button_click",
    event_name: payload.eventName,
    button_label: payload.buttonLabel,
    target_type: payload.targetType,
    target_id: payload.targetId !== undefined ? String(payload.targetId) : undefined,
    target_title: payload.targetTitle,
    page_path: path,
    locale: payload.locale || "id",
    ...attribution,
  })

  // Also push to GTM dataLayer for GA4 / Google Ads visibility
  try {
    const win = window as unknown as { dataLayer?: Record<string, unknown>[] }
    win.dataLayer = win.dataLayer || []
    win.dataLayer.push({
      event: payload.eventName,
      button_label: payload.buttonLabel,
      target_type: payload.targetType,
      target_id: payload.targetId,
      target_title: payload.targetTitle,
      locale: payload.locale || "id",
    })
  } catch {
    // Ignore GTM errors
  }
}
