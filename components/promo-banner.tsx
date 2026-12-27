"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, Check, ChevronLeft, ChevronRight, Flame } from "lucide-react"
import { useContact } from "@/hooks/useContact"
import { trackButtonClick } from "@/lib/analytics"

interface PromoItem {
  id: number
  badge?: Record<string, string> | string | null
  title: Record<string, string> | string
  highlight?: Record<string, string> | string | null
  features?: Record<string, string[]> | string[] | null
  cta_text?: Record<string, string> | string | null
  whatsapp_message?: Record<string, string> | string | null
  end_date: string
  is_active: boolean
  sort_order: number
}

interface PromoBannerProps {
  locale?: string
}

interface CountdownTime {
  days: string
  hours: string
  minutes: string
  seconds: string
  isExpired: boolean
}

const LOCALE_LABELS: Record<
  string,
  {
    defaultBadge: string
    defaultCta: string
    days: string
    hours: string
    minutes: string
    seconds: string
    prevAria: string
    nextAria: string
  }
> = {
  id: {
    defaultBadge: "PENAWARAN TERBATAS",
    defaultCta: "Klaim Promo via WhatsApp",
    days: "HARI",
    hours: "JAM",
    minutes: "MENIT",
    seconds: "DETIK",
    prevAria: "Promo sebelumnya",
    nextAria: "Promo berikutnya",
  },
  en: {
    defaultBadge: "LIMITED OFFER",
    defaultCta: "Claim Promo via WhatsApp",
    days: "DAYS",
    hours: "HOURS",
    minutes: "MINS",
    seconds: "SECS",
    prevAria: "Previous promo",
    nextAria: "Next promo",
  },
  "zh-Hans": {
    defaultBadge: "限时优惠",
    defaultCta: "通过 WhatsApp 领取优惠",
    days: "天",
    hours: "时",
    minutes: "分",
    seconds: "秒",
    prevAria: "上一个优惠",
    nextAria: "下一个优惠",
  },
}

function getLocalizedString(
  field: Record<string, string> | string | null | undefined,
  locale: string,
  fallback = ""
): string {
  if (!field) return fallback
  if (typeof field === "string") {
    try {
      const parsed = JSON.parse(field)
      if (parsed && typeof parsed === "object") {
        return (
          parsed[locale] ||
          parsed["id"] ||
          parsed["en"] ||
          Object.values(parsed).find((v) => typeof v === "string" && v.trim().length > 0) ||
          fallback
        )
      }
    } catch {
      return field || fallback
    }
  }
  if (typeof field === "object") {
    const val =
      field[locale] ||
      field["id"] ||
      field["en"] ||
      Object.values(field).find((v) => typeof v === "string" && v.trim().length > 0)
    return typeof val === "string" && val.trim().length > 0 ? val : fallback
  }
  return fallback
}

function getLocalizedFeatures(
  field: Record<string, string[]> | string[] | null | undefined,
  locale: string
): string[] {
  if (!field) return []
  if (Array.isArray(field)) {
    return field.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
  }
  if (typeof field === "object") {
    const list =
      field[locale] ||
      field["id"] ||
      field["en"] ||
      Object.values(field).find((v) => Array.isArray(v) && v.length > 0)
    if (Array.isArray(list)) {
      return list.filter((item): item is string => typeof item === "string" && item.trim().length > 0)
    }
  }
  return []
}

function calculateRemaining(endDateIso: string | undefined, serverOffsetMs: number): CountdownTime {
  if (!endDateIso) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00", isExpired: true }
  }
  const targetMs = new Date(endDateIso).getTime()
  if (Number.isNaN(targetMs)) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00", isExpired: true }
  }
  const nowMs = Date.now() + serverOffsetMs
  const diff = Math.max(0, targetMs - nowMs)

  if (diff <= 0) {
    return { days: "00", hours: "00", minutes: "00", seconds: "00", isExpired: true }
  }

  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
    isExpired: false,
  }
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  )
}

export function PromoBanner({ locale = "id" }: PromoBannerProps) {
  const [isMounted, setIsMounted] = useState(false)
  const [promos, setPromos] = useState<PromoItem[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [serverOffsetMs, setServerOffsetMs] = useState(0)
  const [tick, setTick] = useState(0)

  const { selectedContact, getWhatsAppUrl } = useContact(locale)
  const labels = LOCALE_LABELS[locale] || LOCALE_LABELS.id

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
        if (!apiUrl) return

        const res = await fetch(`${apiUrl}/api/promos`, {
          headers: {
            Accept: "application/json",
            "X-Locale": locale,
          },
          cache: "no-store",
        })

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`)
        }

        const json = await res.json()
        if (json.server_time) {
          const parsedServerTime = new Date(json.server_time).getTime()
          if (!Number.isNaN(parsedServerTime)) {
            setServerOffsetMs(parsedServerTime - Date.now())
          }
        }

        const rawData: PromoItem[] = Array.isArray(json) ? json : json.data || []
        setPromos(rawData)
        setCurrentIndex((prev) => (rawData.length > 0 && prev >= rawData.length ? 0 : prev))
      } catch (error) {
        console.error("Gagal memuat data promo:", error)
      }
    }

    fetchPromos()
  }, [locale])

  // Live 1-second timer for dynamic countdown
  useEffect(() => {
    if (promos.length === 0) return
    const interval = setInterval(() => {
      setTick((t) => t + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [promos.length])

  // Auto-slide every 7 seconds if multiple promos
  useEffect(() => {
    if (promos.length <= 1 || isPaused) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % promos.length)
    }, 7000)
    return () => clearInterval(timer)
  }, [promos.length, isPaused])

  const handlePrev = useCallback(() => {
    if (promos.length <= 1) return
    setCurrentIndex((prev) => (prev - 1 + promos.length) % promos.length)
  }, [promos.length])

  const handleNext = useCallback(() => {
    if (promos.length <= 1) return
    setCurrentIndex((prev) => (prev + 1) % promos.length)
  }, [promos.length])

  const activePromo = promos[currentIndex]

  const countdown = useMemo(
    () => calculateRemaining(activePromo?.end_date, serverOffsetMs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activePromo?.end_date, serverOffsetMs, tick]
  )

  if (!isMounted || promos.length === 0 || !activePromo) {
    return null
  }

  const badgeText = getLocalizedString(activePromo.badge, locale, labels.defaultBadge)
  const titleText = getLocalizedString(activePromo.title, locale)
  const highlightText = getLocalizedString(activePromo.highlight, locale)
  const features = getLocalizedFeatures(activePromo.features, locale)
  const ctaText = getLocalizedString(activePromo.cta_text, locale, labels.defaultCta)

  const defaultWaMsg =
    locale === "en"
      ? `Hello Key Lock Indonesia, I am interested in claiming this promo: ${titleText} ${highlightText}`.trim()
      : locale === "zh-Hans"
      ? `您好 Key Lock Indonesia，我想咨询此优惠活动：${titleText} ${highlightText}`.trim()
      : `Halo Key Lock Indonesia, saya tertarik mengklaim promo: ${titleText} ${highlightText}`.trim()

  const waMessage = getLocalizedString(activePromo.whatsapp_message, locale, defaultWaMsg)
  const whatsappUrl = getWhatsAppUrl(selectedContact, waMessage)

  const timeBlocks = [
    { value: countdown.days, label: labels.days },
    { value: countdown.hours, label: labels.hours },
    { value: countdown.minutes, label: labels.minutes },
    { value: countdown.seconds, label: labels.seconds },
  ]

  return (
    <section
      id="promo"
      aria-label="Promo Banner"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full overflow-hidden bg-gradient-to-r from-[#FFCC00] via-[#FFC107] to-[#F5A600] text-[#0b1324] select-none"
    >
      {/* Subtle decorative radial light */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-amber-600/20 blur-3xl" />

      {/* Left Navigation Arrow */}
      {promos.length > 1 && (
        <button
          type="button"
          onClick={handlePrev}
          aria-label={labels.prevAria}
          className="hidden md:flex absolute left-3 lg:left-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-[#0f172a]/35 text-white backdrop-blur-sm transition-all duration-200 hover:bg-[#0f172a]/65 hover:scale-105 cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {/* Right Navigation Arrow */}
      {promos.length > 1 && (
        <button
          type="button"
          onClick={handleNext}
          aria-label={labels.nextAria}
          className="hidden md:flex absolute right-3 lg:right-6 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full bg-[#0f172a]/35 text-white backdrop-blur-sm transition-all duration-200 hover:bg-[#0f172a]/65 hover:scale-105 cursor-pointer"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8 md:px-16 py-8 sm:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activePromo.id}-${locale}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7 lg:gap-10"
          >
            {/* Left Side: Badge, Title, Highlight, Features */}
            <div className="flex-1 text-left">
              <div className="flex flex-wrap items-center gap-2.5 mb-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] px-3.5 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#FACC15] shadow-sm">
                  <Flame className="h-3.5 w-3.5 text-orange-400 fill-orange-400" />
                  {badgeText}
                </span>

                {promos.length > 1 && (
                  <span className="inline-flex items-center rounded-full border border-[#0f172a]/50 bg-transparent px-3 py-1 text-xs font-bold text-[#0f172a] tabular-nums">
                    {currentIndex + 1} / {promos.length}
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-[1.2] tracking-tight text-[#0b1324]">
                <span className="block">{titleText}</span>
                {highlightText && <span className="block mt-0.5">{highlightText}</span>}
              </h2>

              {features.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs sm:text-sm font-semibold text-[#1e293b]">
                  {features.map((feat, idx) => (
                    <span key={`${feat}-${idx}`} className="inline-flex items-center gap-1.5">
                      {idx > 0 && (
                        <span className="text-[#0f172a]/50 mr-1" aria-hidden="true">
                          •
                        </span>
                      )}
                      <Check className="h-3.5 w-3.5 text-[#0f172a] stroke-[2.75]" />
                      <span>{feat}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right Side: Live Countdown & WhatsApp CTA */}
            <div className="w-full lg:w-auto flex flex-col items-stretch sm:items-center lg:items-end shrink-0">
              <div className="w-full sm:w-auto">
                {/* Countdown Boxes */}
                <div className="flex items-start justify-center gap-1.5 sm:gap-2.5">
                  {timeBlocks.map((block, idx) => (
                    <div key={block.label} className="flex items-start gap-1.5 sm:gap-2.5">
                      <div className="flex flex-col items-center">
                        <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl bg-[#0f172a] text-2xl sm:text-[26px] font-extrabold tracking-tight text-[#FACC15] shadow-md shadow-slate-950/20 tabular-nums">
                          {block.value}
                        </div>
                        <span className="mt-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#0f172a]/85">
                          {block.label}
                        </span>
                      </div>

                      {idx < timeBlocks.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="mt-2.5 sm:mt-3 text-xl sm:text-2xl font-extrabold text-[#0f172a]"
                        >
                          :
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* CTA Button */}
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackButtonClick({
                      eventName: "promo_cta_click",
                      buttonLabel: ctaText,
                      targetType: "promo",
                      targetId: activePromo.id,
                      targetTitle: `${titleText} ${highlightText}`.trim(),
                      locale,
                    })
                  }
                  className="mt-4 w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0f172a] px-6 py-3.5 text-sm sm:text-[15px] font-semibold text-white shadow-lg shadow-slate-950/20 transition-all duration-200 hover:bg-[#1e293b] hover:-translate-y-0.5 active:translate-y-0"
                >
                  <WhatsAppIcon className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                  <span>{ctaText}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </a>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Pagination Dots + Mobile Prev/Next */}
        {promos.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label={labels.prevAria}
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-full bg-[#0f172a]/20 text-[#0f172a] active:bg-[#0f172a]/40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              {promos.map((item, idx) => {
                const isActive = idx === currentIndex
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    aria-label={`Promo ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? "w-6 bg-[#0f172a]"
                        : "w-1.5 bg-[#0f172a]/30 hover:bg-[#0f172a]/55"
                    }`}
                  />
                )
              })}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label={labels.nextAria}
              className="flex md:hidden h-8 w-8 items-center justify-center rounded-full bg-[#0f172a]/20 text-[#0f172a] active:bg-[#0f172a]/40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
