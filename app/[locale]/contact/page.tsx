import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Mail, MessageCircle, Globe, ArrowRight, CheckCircle2 } from "lucide-react";
import { BUSINESS_INFO } from "@/lib/business-info";
import { DEFAULT_CONTACTS } from "@/lib/contact";
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  type Locale,
} from "@/lib/seo";

const CONTACT_COPY: Record<
  Locale,
  {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    subheading: string;
    officeTitle: string;
    phoneLabel: string;
    emailLabel: string;
    areaLabel: string;
    waPrimary: string;
    quickQuoteTitle: string;
    quickQuoteDesc: string;
    promoLabel: string;
    mapTitle: string;
    aboutLink: string;
    termsLink: string;
  }
> = {
  id: {
    metaTitle: "Hubungi Kami | PT Key Lock Indonesia",
    metaDescription:
      "Hubungi PT Key Lock Indonesia di Karawang untuk sewa forklift promo Rp 8.000.000/bulan, penjualan forklift, material handling, dan pallet racking gudang.",
    badge: "KONTAK RESMI",
    heading: "Hubungi PT Key Lock Indonesia",
    subheading:
      "Diskusikan kebutuhan sewa forklift, penjualan unit, peralatan material handling, maupun sistem pallet racking gudang bersama tim kami di Karawang, Cikarang, Bekasi, dan Jawa Barat.",
    officeTitle: "Kantor & Informasi Bisnis",
    phoneLabel: "Telepon / WhatsApp Bisnis",
    emailLabel: "Email Resmi",
    areaLabel: "Area Layanan",
    waPrimary: "Chat WhatsApp Sekarang",
    quickQuoteTitle: "Minta Penawaran Cepat per Layanan",
    quickQuoteDesc:
      "Pilih layanan di bawah ini untuk langsung terhubung ke WhatsApp resmi kami dengan format pesan yang sudah disiapkan.",
    promoLabel: "Promo Aktif: Sewa Forklift Rp 8.000.000/bulan",
    mapTitle: "Lokasi Kantor PT Key Lock Indonesia",
    aboutLink: "Tentang Perusahaan",
    termsLink: "Syarat & Ketentuan",
  },
  en: {
    metaTitle: "Contact Us | PT Key Lock Indonesia",
    metaDescription:
      "Contact PT Key Lock Indonesia in Karawang for forklift rental (promo IDR 8,000,000/month), forklift sales, material handling equipment, and warehouse pallet racking.",
    badge: "OFFICIAL CONTACT",
    heading: "Contact PT Key Lock Indonesia",
    subheading:
      "Discuss your forklift rental, forklift purchase, material handling equipment, or warehouse pallet racking requirements with our team serving Karawang, Cikarang, Bekasi, and West Java.",
    officeTitle: "Office & Business Information",
    phoneLabel: "Business Phone / WhatsApp",
    emailLabel: "Official Email",
    areaLabel: "Service Area",
    waPrimary: "Chat on WhatsApp",
    quickQuoteTitle: "Quick Quotation by Service",
    quickQuoteDesc:
      "Select a service below to open a pre-filled inquiry directly on our official WhatsApp line.",
    promoLabel: "Active Promo: Forklift Rental IDR 8,000,000/month",
    mapTitle: "PT Key Lock Indonesia Office Location",
    aboutLink: "About Company",
    termsLink: "Terms of Service",
  },
  "zh-Hans": {
    metaTitle: "联系我们 | PT Key Lock Indonesia",
    metaDescription:
      "联系位于加拉璜的 PT Key Lock Indonesia，咨询叉车租赁（优惠每月 8,000,000 印尼盾起）、叉车销售、物料搬运设备及仓库托盘货架。",
    badge: "官方联系方式",
    heading: "联系 PT Key Lock Indonesia",
    subheading:
      "欢迎咨询叉车租赁、叉车销售、工业物料搬运设备及仓库托盘货架系统。我们的服务覆盖加拉璜、芝加朗、勿加泗及西爪哇工业区。",
    officeTitle: "办公地址与企业信息",
    phoneLabel: "官方电话 / WhatsApp",
    emailLabel: "官方邮箱",
    areaLabel: "服务区域",
    waPrimary: "通过 WhatsApp 立即咨询",
    quickQuoteTitle: "按业务快速获取报价",
    quickQuoteDesc: "选择下方服务项目，即可通过官方 WhatsApp 直接发送询价消息。",
    promoLabel: "当前优惠：叉车租赁每月 8,000,000 印尼盾起",
    mapTitle: "PT Key Lock Indonesia 公司位置",
    aboutLink: "关于我们",
    termsLink: "服务条款",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const copy = CONTACT_COPY[locale];
  const alternates = buildAlternates(locale, "/contact");

  return {
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates,
    openGraph: {
      title: copy.metaTitle,
      description: copy.metaDescription,
      url: alternates.canonical as string,
      type: "website",
      locale: getOpenGraphLocale(locale),
    },
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const copy = CONTACT_COPY[locale];

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-3xl">
          <span className="inline-block rounded-full bg-amber-400/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
            {copy.badge}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0c1a30] sm:text-5xl">
            {copy.heading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {copy.subheading}
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          {/* Official Business Information */}
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm lg:col-span-6">
            <h2 className="font-heading text-xl font-bold text-[#0c1a30]">
              {copy.officeTitle}
            </h2>

            <div className="mt-6 space-y-5 text-sm text-slate-700">
              <div className="flex items-start gap-3.5">
                <MapPin className="mt-0.5 size-5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-semibold text-[#0c1a30]">{BUSINESS_INFO.legalName}</p>
                  <p className="mt-1 leading-relaxed text-slate-600">
                    {BUSINESS_INFO.address.fullText}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Phone className="mt-0.5 size-5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-semibold text-[#0c1a30]">{copy.phoneLabel}</p>
                  <a
                    href={`tel:${BUSINESS_INFO.telephoneE164}`}
                    className="mt-1 inline-block text-slate-700 underline decoration-amber-400/70 underline-offset-4 hover:text-[#0c1a30]"
                  >
                    {BUSINESS_INFO.telephone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="mt-0.5 size-5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-semibold text-[#0c1a30]">{copy.emailLabel}</p>
                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="mt-1 inline-block text-slate-700 underline decoration-amber-400/70 underline-offset-4 hover:text-[#0c1a30]"
                  >
                    {BUSINESS_INFO.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Globe className="mt-0.5 size-5 shrink-0 text-amber-500" />
                <div>
                  <p className="font-semibold text-[#0c1a30]">{copy.areaLabel}</p>
                  <p className="mt-1 text-slate-600">{BUSINESS_INFO.areaServed.join(" • ")}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={BUSINESS_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500"
              >
                <MessageCircle className="size-4" />
                {copy.waPrimary}
              </a>
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0c1a30] transition-colors hover:bg-slate-50"
              >
                <Mail className="size-4" />
                {BUSINESS_INFO.email}
              </a>
            </div>

            <div className="mt-8 border-t border-slate-100 pt-5 flex flex-wrap gap-4 text-xs font-semibold text-slate-600">
              <Link href={`/${locale}/about`} className="hover:text-[#0c1a30] underline underline-offset-4">
                {copy.aboutLink}
              </Link>
              <Link href={`/${locale}/terms`} className="hover:text-[#0c1a30] underline underline-offset-4">
                {copy.termsLink}
              </Link>
            </div>
          </section>

          {/* Quick Quote by Service */}
          <section className="rounded-3xl border border-slate-200 bg-[#0c1a30] p-8 text-white shadow-sm lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-bold text-[#0c1a30]">
              <CheckCircle2 className="size-3.5" />
              {copy.promoLabel}
            </div>

            <h2 className="mt-5 font-heading text-xl font-bold text-white">
              {copy.quickQuoteTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {copy.quickQuoteDesc}
            </p>

            <div className="mt-6 space-y-3">
              {BUSINESS_INFO.services.map((service) => {
                const label = service.name[locale] || service.name.id;
                const desc = service.description[locale] || service.description.id;
                const msg =
                  locale === "en"
                    ? `Hello ${BUSINESS_INFO.legalName}, I would like to request a quotation for ${label}.`
                    : locale === "zh-Hans"
                      ? `您好 ${BUSINESS_INFO.legalName}，我想咨询关于${label}的报价。`
                      : `Halo ${BUSINESS_INFO.legalName}, saya ingin meminta penawaran untuk layanan ${label}.`;
                const waHref = `${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(msg)}`;

                return (
                  <a
                    key={service.id}
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 transition-colors hover:border-amber-400/60 hover:bg-white/10"
                  >
                    <div>
                      <p className="font-semibold text-white group-hover:text-amber-300">
                        {label}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">{desc}</p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-amber-400 transition-transform group-hover:translate-x-1" />
                  </a>
                );
              })}
            </div>
          </section>
        </div>

        {/* Embedded Google Maps */}
        <section className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="font-heading text-base font-bold text-[#0c1a30]">
              {copy.mapTitle}
            </h2>
          </div>
          <iframe
            title={copy.mapTitle}
            src={DEFAULT_CONTACTS.googleMapsUrl}
            className="h-80 w-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </div>
    </div>
  );
}
