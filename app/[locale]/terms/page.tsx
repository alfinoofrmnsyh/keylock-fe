import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_INFO } from "@/lib/business-info";
import {
  buildAlternates,
  getOpenGraphLocale,
  normalizeLocale,
  type Locale,
} from "@/lib/seo";

interface TermsSection {
  title: string;
  body: string;
}

const TERMS_COPY: Record<
  Locale,
  {
    metaTitle: string;
    metaDescription: string;
    badge: string;
    heading: string;
    intro: string;
    sections: TermsSection[];
    contactPrompt: string;
    contactLink: string;
    aboutLink: string;
  }
> = {
  id: {
    metaTitle: "Syarat & Ketentuan | PT Key Lock Indonesia",
    metaDescription:
      "Syarat dan ketentuan penggunaan situs web, informasi promo sewa forklift, penjualan unit, material handling, dan pallet racking PT Key Lock Indonesia.",
    badge: "LEGAL & KETENTUAN",
    heading: "Syarat & Ketentuan Layanan",
    intro:
      "Dengan mengakses dan menggunakan situs web keylockindonesia.com yang dikelola oleh PT Key Lock Indonesia, Anda menyetujui ketentuan berikut ini.",
    sections: [
      {
        title: "1. Ruang Lingkup Informasi Situs Web",
        body: "Informasi produk, spesifikasi teknis, katalog layanan sewa forklift, penjualan forklift, peralatan material handling (hand stacker, pallet mover), dan sistem pallet racking gudang disajikan sebagai referensi umum. Spesifikasi final dan ketersediaan unit dikonfirmasi secara tertulis melalui penawaran resmi dari PT Key Lock Indonesia.",
      },
      {
        title: "2. Penawaran Harga & Promo Sewa Forklift",
        body: "Informasi promo aktif — termasuk promo sewa forklift mulai Rp 8.000.000/bulan — bersifat indikatif dan berlaku sesuai ketersediaan unit, durasi kontrak, lokasi pengiriman (Karawang, Cikarang, Bekasi, dan kawasan industri Jawa Barat), serta syarat perjanjian sewa tertulis yang disepakati kedua belah pihak.",
      },
      {
        title: "3. Kontrak Sewa, Pengiriman, & Keselamatan Operasional",
        body: "Setiap transaksi penyewaan maupun pembelian unit diatur lebih lanjut dalam kontrak atau surat perjanjian resmi antara PT Key Lock Indonesia dan pelanggan. Pelanggan bertanggung jawab memastikan pengoperasian unit dilakukan sesuai standar keselamatan kerja (K3) dan ketentuan perawatan yang disepakati.",
      },
      {
        title: "4. Hak Kekayaan Intelektual",
        body: "Seluruh teks, logo, tata letak, foto dokumentasi proyek, dan materi publikasi pada situs ini merupakan milik PT Key Lock Indonesia atau digunakan dengan izin yang sah. Penggunaan ulang materi komersial tanpa izin tertulis tidak diperkenankan.",
      },
      {
        title: "5. Batasan Tanggung Jawab",
        body: "PT Key Lock Indonesia berupaya menjaga keakuratan dan ketersediaan informasi situs web. Namun demikian, kami tidak bertanggung jawab atas kerugian tidak langsung yang timbul akibat gangguan jaringan atau ketergantungan pada informasi katalog tanpa konfirmasi penawaran tertulis resmi.",
      },
      {
        title: "6. Hukum yang Berlaku & Perubahan Ketentuan",
        body: "Ketentuan ini tunduk pada hukum Republik Indonesia. PT Key Lock Indonesia dapat memperbarui isi Syarat & Ketentuan ini sewaktu-waktu dan versi terbaru berlaku sejak dipublikasikan di halaman ini.",
      },
    ],
    contactPrompt: "Pertanyaan terkait syarat layanan atau permintaan penawaran resmi dapat disampaikan melalui halaman kontak kami:",
    contactLink: "Hubungi PT Key Lock Indonesia",
    aboutLink: "Tentang Perusahaan",
  },
  en: {
    metaTitle: "Terms of Service | PT Key Lock Indonesia",
    metaDescription:
      "Terms and conditions governing website usage, forklift rental promotions, forklift sales, material handling equipment, and warehouse pallet racking by PT Key Lock Indonesia.",
    badge: "LEGAL & TERMS",
    heading: "Terms of Service",
    intro:
      "By accessing and using keylockindonesia.com operated by PT Key Lock Indonesia, you agree to the following terms and conditions.",
    sections: [
      {
        title: "1. Scope of Website Information",
        body: "Product descriptions, technical specifications, and service details covering forklift rental, forklift sales, material handling equipment (hand stackers, pallet movers), and warehouse pallet racking systems are provided for general reference. Final specifications and unit availability are confirmed in an official written quotation from PT Key Lock Indonesia.",
      },
      {
        title: "2. Quotations & Forklift Rental Promotions",
        body: "Promotional pricing — including active forklift rental offers starting from IDR 8,000,000/month — is subject to unit availability, contract duration, delivery area (Karawang, Cikarang, Bekasi, and West Java industrial estates), and the written rental agreement executed by both parties.",
      },
      {
        title: "3. Rental Agreements, Delivery & Safe Operation",
        body: "All rental and sales transactions are governed by formal contracts or purchase orders issued by PT Key Lock Indonesia. Customers are responsible for ensuring equipment is operated in compliance with workplace safety standards and agreed maintenance schedules.",
      },
      {
        title: "4. Intellectual Property",
        body: "All text, logos, layouts, project documentation photos, and published materials on this website belong to PT Key Lock Indonesia or are used with authorization. Commercial reproduction without prior written consent is prohibited.",
      },
      {
        title: "5. Limitation of Liability",
        body: "PT Key Lock Indonesia strives to maintain accurate and up-to-date website information. However, we are not liable for indirect damages arising from network interruptions or reliance on catalog figures without official written quotation confirmation.",
      },
      {
        title: "6. Governing Law & Updates",
        body: "These terms are governed by the laws of the Republic of Indonesia. PT Key Lock Indonesia may update these Terms of Service from time to time, with the latest version taking effect upon publication on this page.",
      },
    ],
    contactPrompt: "For questions regarding these terms or official quotations, please reach out via our contact page:",
    contactLink: "Contact PT Key Lock Indonesia",
    aboutLink: "About Us",
  },
  "zh-Hans": {
    metaTitle: "服务条款 | PT Key Lock Indonesia",
    metaDescription:
      "PT Key Lock Indonesia 网站使用条款及叉车租赁优惠、叉车销售、物料搬运设备和仓库托盘货架服务条款。",
    badge: "法律与条款",
    heading: "服务条款",
    intro:
      "访问并使用由 PT Key Lock Indonesia 运营的 keylockindonesia.com 网站，即表示您同意遵守以下条款。",
    sections: [
      {
        title: "1. 网站信息范围",
        body: "本网站展示的叉车租赁、叉车销售、物料搬运设备（堆高车、托盘搬运车）及仓库托盘货架系统的产品信息与技术参数仅供参考。最终配置及库存状态以 PT Key Lock Indonesia 出具的正式书面报价单为准。",
      },
      {
        title: "2. 报价与叉车租赁优惠",
        body: "网站公布的促销价格（包括每月 8,000,000 印尼盾起的叉车租赁优惠）需视设备库存、租赁期限、交付区域（加拉璜、芝加朗、勿加泗及西爪哇工业区）及双方签署的正式租赁合同条款而定。",
      },
      {
        title: "3. 租赁合同、交付与安全操作",
        body: "所有租赁与销售交易均以 PT Key Lock Indonesia 与客户签署的正式合同或采购订单为准。客户应确保设备操作符合工业安全规范及约定的维保要求。",
      },
      {
        title: "4. 知识产权",
        body: "本网站所有文字、标识、页面设计及项目实景照片均归 PT Key Lock Indonesia 所有或经合法授权使用。未经书面许可，不得用于商业转载或复制。",
      },
      {
        title: "5. 责任限制",
        body: "PT Key Lock Indonesia 致力于确保网站信息准确有效，但不对因网络中断或未经正式书面报价确认而直接依据目录信息所产生的间接损失承担责任。",
      },
      {
        title: "6. 适用法律与条款更新",
        body: "本条款受印度尼西亚共和国法律管辖。PT Key Lock Indonesia 可根据需要更新本服务条款，更新后的版本自公布于本页面之日起生效。",
      },
    ],
    contactPrompt: "如对本服务条款或正式报价有任何疑问，请通过我们的官方联系页面咨询：",
    contactLink: "联系 PT Key Lock Indonesia",
    aboutLink: "关于我们",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const copy = TERMS_COPY[locale];
  const alternates = buildAlternates(locale, "/terms");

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

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = normalizeLocale(rawLocale);
  const copy = TERMS_COPY[locale];

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-24">
      <article className="mx-auto max-w-4xl px-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <span className="inline-block rounded-full bg-amber-400/20 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
            {copy.badge}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-[#0c1a30] sm:text-4xl">
            {copy.heading}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            {copy.intro}
          </p>

          <div className="mt-8 space-y-6">
            {copy.sections.map((section) => (
              <section key={section.title} className="border-t border-slate-100 pt-6">
                <h2 className="font-heading text-lg font-bold text-[#0c1a30]">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-slate-50 p-6 border border-slate-200">
            <p className="text-sm text-slate-700">{copy.contactPrompt}</p>
            <p className="mt-2 text-sm text-slate-600">
              <strong>{BUSINESS_INFO.legalName}</strong> — {BUSINESS_INFO.address.fullText}
              <br />
              Tel / WhatsApp: {BUSINESS_INFO.telephone} | Email: {BUSINESS_INFO.email}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
              <Link
                href={`/${locale}/contact`}
                className="text-amber-700 hover:text-[#0c1a30] underline underline-offset-4"
              >
                {copy.contactLink}
              </Link>
              <Link
                href={`/${locale}/about`}
                className="text-slate-600 hover:text-[#0c1a30] underline underline-offset-4"
              >
                {copy.aboutLink}
              </Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
