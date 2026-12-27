import { Analytics } from '@vercel/analytics/next'
import type { Metadata } from 'next'
import { Inter, Poppins, Montserrat, Geist_Mono } from 'next/font/google'
import Script from 'next/script' // <-- 1. Import komponen Script bawaan Next.js
import '../globals.css'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { PageViewTracker } from '@/components/page-view-tracker'
import { fetchApiJson } from '@/lib/api'
import { getOpenGraphLocale, normalizeLocale, SITE_URL } from '@/lib/seo'

// 1. Inisialisasi Google Fonts secara optimal
const inter = Inter({ variable: '--font-inter', subsets: ['latin'] })
const poppins = Poppins({
  variable: '--font-poppins',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
})
const montserrat = Montserrat({
  variable: '--font-montserrat',
  subsets: ['latin'],
  weight: ['500', '600', '700', '800', '900'],
})
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

// 2. Kamus Konten SEO Default (fallback jika subhalaman tidak menimpa)
const SEO_CONTENT: Record<string, { title: string; description: string }> = {
  id: {
    title: 'Keylock Indonesia | Sewa Forklift & Material Handling',
    description: 'PT Key Lock Indonesia menyediakan sewa forklift, forklift elektrik, scissor lift, material handling, dan industrial tools di Karawang, Cikarang, dan Bekasi.',
  },
  en: {
    title: 'Keylock Indonesia | Forklift Rental & Material Handling',
    description: 'PT Key Lock Indonesia provides forklift rental, electric forklifts, scissor lifts, material handling equipment, and industrial tools in Karawang, Cikarang, and Bekasi.',
  },
  'zh-Hans': {
    title: 'Keylock Indonesia | 叉车租赁与工业物料搬运设备',
    description: 'PT Key Lock Indonesia 为加拉璜、芝加朗和勿加泗工业区提供叉车租赁、电动叉车、剪叉式升降机、物料搬运设备及工业工具。',
  },
}

// 3. Generator Metadata Global (metadataBase + default fallback; canonical diatur per halaman)
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params
  const locale = normalizeLocale(rawLocale)
  const seo = SEO_CONTENT[locale] || SEO_CONTENT.id

  return {
    metadataBase: new URL(SITE_URL),
    title: seo.title,
    description: seo.description,
    authors: [{ name: 'PT Key Lock Indonesia' }],
    openGraph: {
      siteName: 'PT Key Lock Indonesia',
      title: seo.title,
      description: seo.description,
      type: 'website',
      locale: getOpenGraphLocale(locale),
    },
  }
}

// 4. Standarisasi Parameter Rute Statis Next.js
export async function generateStaticParams() {
  return [{ locale: 'id' }, { locale: 'en' }, { locale: 'zh-Hans' }]
}

async function getNavbarCategories(locale: string): Promise<Array<{ name: string; slug: string }>> {
  const res = await fetchApiJson<Array<{ name?: string; slug?: string }> | { data?: Array<{ name?: string; slug?: string }> }>(
    '/api/categories',
    {
      timeoutMs: 6000,
      revalidate: 300,
      headers: { 'X-Locale': locale },
    }
  )
  if (!res.ok || !res.data) {
    return []
  }
  const list = Array.isArray(res.data) ? res.data : res.data.data || []
  return list
    .filter((c): c is { name: string; slug: string } => Boolean(c?.slug && c?.name))
    .map((c) => ({ slug: c.slug, name: c.name }))
}

// 5. Komponen Layout Utama (RootLayout)
export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode
  params: Promise<{ locale: string }>
}>) {
  const { locale: rawLocale } = await params
  const locale = normalizeLocale(rawLocale)
  const initialCategories = await getNavbarCategories(locale)

  return (
    <html
      lang={locale}
      className={`${inter.variable} ${poppins.variable} ${montserrat.variable} ${geistMono.variable} bg-background`}
    >
      <head>
          {/* 1. Script Google Tag Manager (gtag.js) */}
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-5S436JBQ');`,
            }}
          />
        </head>
      <body className="font-sans antialiased text-slate-900 bg-white flex flex-col min-h-screen">
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-5S436JBQ"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        {/* VISITOR ANALYTICS TRACKER */}
        <PageViewTracker locale={locale} />

        {/* HEADER / NAVBAR GLOBAL */}
        <Navbar locale={locale} initialCategories={initialCategories} />
        
        {/* MAIN CONTAINER CONTENT */}
        <main className="w-full flex-grow">
          {children}
        </main>
        
        {/* FOOTER GLOBAL */}
        <Footer locale={locale} />
        
        {/* VERCEL ANALYTICS */}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}