import type { Metadata } from "next"
import { Hero } from "@/components/hero"
import { PromoBanner } from "@/components/promo-banner"
import { About } from "@/components/about"
import { Services } from "@/components/services"
import { LogoCarousel } from "@/components/logocarousel"
import { WhyChooseUs } from "@/components/why-choose-us"
import { ProductSection } from "@/components/product-section"
import { Process } from "@/components/process"
import { GallerySection } from "@/components/gallery"
import { Testimonials } from "@/components/testimonials"
import { Coverage } from "@/components/coverage"
import { Faq } from "@/components/faq"
import { FinalCta } from "@/components/final-cta"
import { TrendingProductSection } from "@/components/trending-product-section"
import { getHomepageServerData } from "@/lib/catalog"
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  truncateDescription,
  type Locale,
} from "@/lib/seo"

export const dynamic = "force-dynamic"

type PageProps = {
  params: Promise<{ locale: string }>
}

const HOME_METADATA_FALLBACK: Record<Locale, { title: string; description: string }> = {
  id: {
    title: "Keylock Indonesia | Sewa Forklift & Material Handling",
    description:
      "PT Key Lock Indonesia menyediakan sewa forklift, forklift elektrik, scissor lift, material handling, dan industrial tools di Karawang, Cikarang, dan Bekasi.",
  },
  en: {
    title: "Keylock Indonesia | Forklift Rental & Material Handling",
    description:
      "PT Key Lock Indonesia provides forklift rental, electric forklifts, scissor lifts, material handling equipment, and industrial tools in Karawang, Cikarang, and Bekasi.",
  },
  "zh-Hans": {
    title: "Keylock Indonesia | 叉车租赁与工业物料搬运设备",
    description:
      "PT Key Lock Indonesia 为加拉璜、芝加朗和勿加泗工业区提供叉车租赁、电动叉车、剪叉式升降机、物料搬运设备及工业工具。",
  },
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const resolvedParams = await params
  const locale = normalizeLocale(resolvedParams?.locale)
  const { cms } = await getHomepageServerData(locale)
  const fallback = HOME_METADATA_FALLBACK[locale]

  const cmsSubtitle = cms?.hero_section?.subtitle
  const description = cmsSubtitle
    ? truncateDescription(cmsSubtitle, 158)
    : fallback.description
  const alternates = buildAlternates(locale, "")

  return {
    title: fallback.title,
    description,
    alternates,
    openGraph: {
      title: fallback.title,
      description,
      url: alternates.canonical as string,
      type: "website",
      locale: getOpenGraphLocale(locale),
    },
  }
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = await params
  const locale = normalizeLocale(resolvedParams?.locale)
  const {
    cms,
    categories: initialCategories,
    products: initialProducts,
    testimonials: initialTestimonials,
    galleries: initialGalleries,
    partners: initialPartners,
  } = await getHomepageServerData(locale)

  return (
    <div className="overflow-x-hidden">
      <Hero locale={locale} cmsData={cms?.hero_section} />
      <PromoBanner locale={locale} />
      <ProductSection
        locale={locale}
        cmsData={cms?.products_section}
        initialCategories={initialCategories}
      />
      <TrendingProductSection
        locale={locale}
        cmsData={cms?.products_section}
        initialProducts={initialProducts}
      />
      <About locale={locale} cmsData={cms?.about_section} />
      <LogoCarousel
        locale={locale}
        cmsData={cms?.products_section}
        initialPartners={initialPartners}
      />
      <Services locale={locale} cmsData={cms?.service_section} />
      <WhyChooseUs locale={locale} cmsData={cms?.advantages_section} />
      <Process locale={locale} cmsData={cms?.workflow_section} />
      <GallerySection
        locale={locale}
        cmsData={cms?.products_section}
        initialGalleries={initialGalleries}
      />
      <Testimonials
        locale={locale}
        cmsData={cms?.testimonials_section}
        initialTestimonials={initialTestimonials}
      />
      <Coverage locale={locale} cmsData={cms?.coverage_section} />
      <Faq locale={locale} cmsData={cms?.faq_section} />
      <FinalCta locale={locale} cmsData={cms?.cta_section} />
    </div>
  )
}
