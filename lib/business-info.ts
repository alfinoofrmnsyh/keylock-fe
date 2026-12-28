import { LOCALES, SITE_URL, type Locale } from "@/lib/seo";

export type ServiceTypeKey =
  | "forklift_rental"
  | "forklift_sales"
  | "pallet_racking"
  | "material_handling";

export interface BusinessServiceItem {
  id: ServiceTypeKey;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  promoPriceIdr?: number;
  promoPeriod?: "MONTH";
}

export const BUSINESS_INFO = {
  legalName: "PT Key Lock Indonesia",
  brandName: "Keylock Indonesia",
  siteUrl: SITE_URL,
  logoUrl: `${SITE_URL}/images/logo.png`,
  telephone: "+62 851-7301-3525",
  telephoneE164: "+6285173013525",
  whatsappDigits: "6285173013525",
  whatsappUrl: "https://wa.me/6285173013525",
  email: "infokeylockindonesia@gmail.com",
  locales: LOCALES,
  address: {
    streetAddress:
      "Jl. Arteri KIIC Rolling Hills, Ruko Pacifik Plaza No. 91, Desa Margakaya, Kec. Telukjambe Barat",
    addressLocality: "Kabupaten Karawang",
    addressRegion: "Jawa Barat",
    // Terverifikasi di codebase (lib/contact.ts & components/footer.tsx)
    postalCode: "41361",
    addressCountry: "ID",
    fullText:
      "Jl. Arteri KIIC Rolling Hills, Ruko Pacifik Plaza No. 91, Desa Margakaya, Kec. Telukjambe Barat, Kabupaten Karawang, Jawa Barat 41361, Indonesia",
  },
  areaServed: [
    "Karawang",
    "Cikarang",
    "Bekasi",
    "Kawasan Industri KIIC",
    "Kawasan Industri Jababeka",
    "Kawasan Industri MM2100",
    "Kawasan Industri Jawa Barat",
  ] as const,
  promo: {
    active: true,
    service: "Sewa Forklift",
    priceIdr: 8000000,
    priceFormatted: "Rp 8.000.000/bulan",
    summary: {
      id: "Promo sewa forklift aktif mulai Rp 8.000.000/bulan (syarat & ketentuan berlaku).",
      en: "Active forklift rental promotion starting from IDR 8,000,000/month (terms & conditions apply).",
      "zh-Hans": "叉车租赁优惠活动每月 8,000,000 印尼盾起（具体以正式合同条款为准）。",
    } as Record<Locale, string>,
  },
  // URL profil media sosial & Google Business Profile resmi terverifikasi
  socialProfiles: [
    {
      id: "instagram",
      label: "Instagram",
      url: "https://www.instagram.com/keylock.indonesia",
    },
    {
      id: "x",
      label: "X (Twitter)",
      url: "https://x.com/keylock_indo",
    },
    {
      id: "facebook",
      label: "Facebook",
      url: "https://www.facebook.com/profile.php?id=61593226096443",
    },
    {
      id: "google_business",
      label: "Google Business Profile",
      url: "https://share.google/J1TBlpbf29MmGq5ik",
    },
  ] as const,
  sameAs: [
    "https://www.instagram.com/keylock.indonesia",
    "https://x.com/keylock_indo",
    "https://www.facebook.com/profile.php?id=61593226096443",
    "https://share.google/J1TBlpbf29MmGq5ik",
  ] as readonly string[],
  services: [
    {
      id: "forklift_rental",
      name: {
        id: "Sewa Forklift",
        en: "Forklift Rental",
        "zh-Hans": "叉车租赁",
      },
      description: {
        id: "Layanan sewa & rental forklift Karawang, Cikarang, Bekasi, serta kawasan industri KIIC, Jababeka, dan MM2100 dengan promo aktif mulai Rp 8.000.000/bulan untuk operasional pabrik dan gudang di Jawa Barat.",
        en: "Industrial forklift rental services for factories and warehouses across Karawang, Cikarang, Bekasi, and KIIC, Jababeka, and MM2100 industrial estates with an active promotion starting from IDR 8,000,000/month.",
        "zh-Hans": "为加拉璜、芝加朗、勿加泗以及 KIIC、Jababeka 和 MM2100 工业区提供工厂与仓库叉车租赁服务，当前优惠每月 8,000,000 印尼盾起。",
      },
      promoPriceIdr: 8000000,
      promoPeriod: "MONTH",
    },
    {
      id: "forklift_sales",
      name: {
        id: "Penjualan Forklift",
        en: "Forklift Sales",
        "zh-Hans": "叉车销售",
      },
      description: {
        id: "Penjualan unit forklift elektrik dan industri untuk kebutuhan logistik, manufaktur, dan pergudangan.",
        en: "Sales of electric and industrial forklift units tailored for logistics, manufacturing, and warehouse operations.",
        "zh-Hans": "提供适用于物流、制造业与仓储运营的电动及工业叉车销售服务。",
      },
    },
    {
      id: "material_handling",
      name: {
        id: "Material Handling Equipment",
        en: "Material Handling Equipment",
        "zh-Hans": "工业物料搬运设备",
      },
      description: {
        id: "Penyediaan peralatan material handling seperti hand stacker, pallet mover, hand pallet, dan peralatan pendukung gudang.",
        en: "Supply of material handling equipment including hand stackers, pallet movers, hand pallets, and warehouse handling tools.",
        "zh-Hans": "提供手动/电动堆高车（Hand Stacker）、托盘搬运车（Pallet Mover）等工业物料搬运设备。",
      },
    },
    {
      id: "pallet_racking",
      name: {
        id: "Sistem Pallet Racking Gudang",
        en: "Warehouse Pallet Racking Systems",
        "zh-Hans": "仓库托盘货架系统",
      },
      description: {
        id: "Perancangan dan penyediaan sistem pallet racking gudang untuk efisiensi kapasitas penyimpanan industri.",
        en: "Warehouse pallet racking systems designed to optimize industrial storage density and material flow.",
        "zh-Hans": "提供高密度工业仓库托盘货架系统，提升仓储空间利用率。",
      },
    },
  ] as readonly BusinessServiceItem[],
} as const;

export function buildHomeMarkdown(locale: Locale = "id"): string {
  const base = BUSINESS_INFO.siteUrl;
  const locPrefix = `${base}/${locale}`;

  if (locale === "en") {
    return [
      `# ${BUSINESS_INFO.legalName}`,
      "",
      `> Official industrial supplier for forklift rental (active promo IDR 8,000,000/month), forklift sales, material handling equipment (hand stacker, pallet mover), and warehouse pallet racking systems serving Karawang, Cikarang, Bekasi, and West Java industrial estates.`,
      "",
      "## Core Services",
      ...BUSINESS_INFO.services.map(
        (s) => `- **${s.name.en}**: ${s.description.en}`
      ),
      "",
      "## Active Promotion",
      `- ${BUSINESS_INFO.promo.summary.en}`,
      "",
      "## Service Coverage",
      `- ${BUSINESS_INFO.areaServed.join(", ")}`,
      "",
      "## Key Pages",
      `- [Home (EN)](${locPrefix})`,
      `- [About Us](${locPrefix}/about)`,
      `- [Contact Us](${locPrefix}/contact)`,
      `- [Terms of Service](${locPrefix}/terms)`,
      `- [Project Gallery](${locPrefix}/gallery)`,
      `- [LLMs Directory](${base}/llms.txt)`,
      "",
      "## Official Contact",
      `- Address: ${BUSINESS_INFO.address.fullText}`,
      `- Phone / WhatsApp: ${BUSINESS_INFO.telephone} (${BUSINESS_INFO.whatsappUrl})`,
      `- Email: ${BUSINESS_INFO.email}`,
      `- Website: ${base}`,
      "",
    ].join("\n");
  }

  if (locale === "zh-Hans") {
    return [
      `# ${BUSINESS_INFO.legalName}`,
      "",
      `> 印度尼西亚工业设备供应商，提供叉车租赁（优惠每月 8,000,000 印尼盾起）、叉车销售、物料搬运设备（堆高车、托盘搬运车）及仓库托盘货架系统，服务加拉璜、芝加朗、勿加泗及西爪哇工业区。`,
      "",
      "## 核心服务",
      ...BUSINESS_INFO.services.map(
        (s) => `- **${s.name["zh-Hans"]}**: ${s.description["zh-Hans"]}`
      ),
      "",
      "## 当前优惠",
      `- ${BUSINESS_INFO.promo.summary["zh-Hans"]}`,
      "",
      "## 服务区域",
      `- ${BUSINESS_INFO.areaServed.join("、")}`,
      "",
      "## 主要页面",
      `- [首页 (中文)](${locPrefix})`,
      `- [关于我们](${locPrefix}/about)`,
      `- [联系我们](${locPrefix}/contact)`,
      `- [服务条款](${locPrefix}/terms)`,
      `- [项目展厅](${locPrefix}/gallery)`,
      `- [LLMs 导航](${base}/llms.txt)`,
      "",
      "## 官方联系方式",
      `- 地址: ${BUSINESS_INFO.address.fullText}`,
      `- 电话 / WhatsApp: ${BUSINESS_INFO.telephone} (${BUSINESS_INFO.whatsappUrl})`,
      `- 邮箱: ${BUSINESS_INFO.email}`,
      `- 官网: ${base}`,
      "",
    ].join("\n");
  }

  return [
    `# ${BUSINESS_INFO.legalName}`,
    "",
    `> PT Key Lock Indonesia melayani sewa & rental forklift Karawang, Cikarang, dan Bekasi (termasuk kawasan industri KIIC, Jababeka, dan MM2100) dengan promo aktif ${BUSINESS_INFO.promo.priceFormatted}, serta penjualan forklift, material handling equipment (hand stacker, pallet mover), dan sistem pallet racking gudang di Jawa Barat.`,
    "",
    "## Layanan Utama",
    ...BUSINESS_INFO.services.map(
      (s) => `- **${s.name.id}**: ${s.description.id}`
    ),
    "",
    "## Promo Aktif",
    `- ${BUSINESS_INFO.promo.summary.id}`,
    "",
    "## Area Layanan",
    `- ${BUSINESS_INFO.areaServed.join(", ")}`,
    "",
    "## Halaman Utama",
    `- [Beranda (ID)](${locPrefix})`,
    `- [Tentang Kami](${locPrefix}/about)`,
    `- [Hubungi Kami](${locPrefix}/contact)`,
    `- [Syarat & Ketentuan](${locPrefix}/terms)`,
    `- [Galeri Project](${locPrefix}/gallery)`,
    `- [Panduan AI (llms.txt)](${base}/llms.txt)`,
    "",
    "## Kontak Resmi",
    `- Alamat: ${BUSINESS_INFO.address.fullText}`,
    `- Telepon / WhatsApp: ${BUSINESS_INFO.telephone} (${BUSINESS_INFO.whatsappUrl})`,
    `- Email: ${BUSINESS_INFO.email}`,
    `- Website: ${base}`,
    "",
  ].join("\n");
}
