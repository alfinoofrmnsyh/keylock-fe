import { Navbar } from "@/components/navbar"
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
import { fetchApiJson } from "@/lib/api"
import type { HomepageCmsData } from "@/hooks/useHomepage"

export const dynamic = "force-dynamic"

type PageProps = {
  params: any
}

interface HomepageApiResponse {
  status?: string
  data?: HomepageCmsData
}

async function getHomepageCmsData(locale: string): Promise<HomepageCmsData | null> {
  const res = await fetchApiJson<HomepageApiResponse>(
    `/api/homepage?locale=${encodeURIComponent(locale)}`,
    { timeoutMs: 3500 }
  )
  if (!res.ok || !res.data?.data) {
    return null
  }
  return res.data.data
}

export default async function Page({ params }: PageProps) {
  const resolvedParams = params instanceof Promise ? await params : params
  const locale = resolvedParams?.locale || "id"
  const cms = await getHomepageCmsData(locale)

  return (
    <main className="overflow-x-hidden">
      <Navbar locale={locale} />
      <Hero locale={locale} cmsData={cms?.hero_section} />
      <PromoBanner locale={locale} />
      <ProductSection locale={locale} cmsData={cms?.products_section} />
      <TrendingProductSection locale={locale} cmsData={cms?.products_section} />
      <About locale={locale} cmsData={cms?.about_section} />
      <LogoCarousel locale={locale} cmsData={cms?.products_section} />
      <Services locale={locale} cmsData={cms?.service_section} />
      <WhyChooseUs locale={locale} cmsData={cms?.advantages_section} />
      <Process locale={locale} cmsData={cms?.workflow_section} />
      <GallerySection locale={locale} cmsData={cms?.products_section} />
      <Testimonials locale={locale} cmsData={cms?.testimonials_section} />
      <Coverage locale={locale} cmsData={cms?.coverage_section} />
      <Faq locale={locale} cmsData={cms?.faq_section} />
      <FinalCta locale={locale} cmsData={cms?.cta_section} />
    </main>
  )
}
