import { NextResponse } from "next/server";
import { BUSINESS_INFO } from "@/lib/business-info";
import { getLayoutNavigationData } from "@/lib/catalog";

export const revalidate = 300;

export async function GET() {
  const base = BUSINESS_INFO.siteUrl;

  let categories: Array<{ name: string; slug: string }> = [];
  let hasPublishedArticles = false;

  try {
    const navData = await getLayoutNavigationData("id");
    categories = navData.categories;
    hasPublishedArticles = navData.hasPublishedArticles;
  } catch {
    // Graceful fallback: only output verified static routes when backend API is unreachable
  }

  const lines: string[] = [
    `# ${BUSINESS_INFO.legalName}`,
    "",
    `> PT Key Lock Indonesia melayani sewa & rental forklift Karawang, Cikarang, dan Bekasi (termasuk kawasan industri KIIC, Jababeka, dan MM2100) dengan promo aktif ${BUSINESS_INFO.promo.priceFormatted}, serta penjualan forklift, material handling equipment (hand stacker, pallet mover), dan sistem pallet racking gudang di Jawa Barat.`,
    "",
    "## Halaman Utama (Bahasa Indonesia)",
    `- [Beranda](${base}/id): Halaman utama PT Key Lock Indonesia, ringkasan layanan, promo sewa forklift Rp 8.000.000/bulan, dan katalog produk.`,
    `- [Tentang Kami](${base}/id/about): Profil perusahaan, visi misi, dan kapabilitas PT Key Lock Indonesia.`,
    `- [Hubungi Kami](${base}/id/contact): Alamat kantor di Karawang, WhatsApp bisnis, email resmi, dan permintaan penawaran.`,
    `- [Syarat & Ketentuan](${base}/id/terms): Ketentuan penggunaan situs web, informasi harga promo, dan layanan PT Key Lock Indonesia.`,
    `- [Galeri Project](${base}/id/gallery): Dokumentasi pengiriman unit forklift dan proyek material handling.`,
  ];

  if (hasPublishedArticles) {
    lines.push(
      `- [Artikel Industri](${base}/id/articles): Panduan dan artikel terkait forklift, material handling, dan operasional gudang.`
    );
  }

  lines.push(
    "",
    "## Multi-Language Pages",
    `- [English Home](${base}/en): Forklift rental, forklift sales, material handling equipment, and warehouse pallet racking in West Java.`,
    `- [About Us (EN)](${base}/en/about): Company profile of PT Key Lock Indonesia.`,
    `- [Contact Us (EN)](${base}/en/contact): Official contact details and quotation inquiry.`,
    `- [Terms of Service (EN)](${base}/en/terms): Terms and conditions of website usage and services.`,
    `- [中文首页 (zh-Hans)](${base}/zh-Hans): 叉车租赁、叉车销售、物料搬运设备及仓库托盘货架系统。`,
    `- [关于我们 (zh-Hans)](${base}/zh-Hans/about): PT Key Lock Indonesia 公司简介。`,
    `- [联系我们 (zh-Hans)](${base}/zh-Hans/contact): 官方地址、WhatsApp 与邮箱联系方式。`,
    `- [服务条款 (zh-Hans)](${base}/zh-Hans/terms): 网站使用与服务条款。`
  );

  lines.push(
    "",
    "## Layanan & Katalog Produk",
    `- **Sewa & Rental Forklift**: Layanan sewa dan rental forklift Karawang, Cikarang, Bekasi (KIIC, Jababeka, MM2100) — promo aktif ${BUSINESS_INFO.promo.priceFormatted} untuk operasional gudang & pabrik.`,
    `- **Penjualan Forklift**: Unit forklift elektrik dan industri untuk operasional jangka panjang.`,
    `- **Material Handling Equipment**: Hand stacker, pallet mover, hand pallet, dan peralatan logistik gudang.`,
    `- **Sistem Pallet Racking Gudang**: Solusi rak gudang industri untuk optimalisasi penyimpanan.`
  );

  if (categories.length > 0) {
    for (const cat of categories) {
      const safeSlug = encodeURIComponent(cat.slug);
      lines.push(
        `- [Kategori ${cat.name}](${base}/id/products/${safeSlug}): Daftar unit dan spesifikasi ${cat.name} dari PT Key Lock Indonesia.`
      );
    }
  } else {
    lines.push(
      `- [Katalog Forklift](${base}/id/products/forklift): Katalog unit forklift dari PT Key Lock Indonesia.`
    );
  }

  lines.push(
    "",
    "## Informasi Bisnis & Kontak Resmi",
    `- Nama Perusahaan: ${BUSINESS_INFO.legalName}`,
    `- Alamat: ${BUSINESS_INFO.address.fullText}`,
    `- Area Layanan: ${BUSINESS_INFO.areaServed.join(", ")}`,
    `- Telepon / WhatsApp: ${BUSINESS_INFO.telephone} (${BUSINESS_INFO.whatsappUrl})`,
    `- Email: ${BUSINESS_INFO.email}`,
    "- Profil Resmi (sameAs):",
    ...BUSINESS_INFO.socialProfiles.map((profile) => `  - [${profile.label}](${profile.url})`),
    "",
    "## Machine-Readable Endpoints",
    `- [XML Sitemap](${base}/sitemap.xml): Peta situs seluruh halaman terindeks.`,
    `- [Robots Policy](${base}/robots.txt): Aturan crawling dan Content-Signal.`,
    `- [MCP Server Card](${base}/.well-known/mcp/server-card.json): Metadata SEP-1649 MCP Server Card.`,
    `- [MCP Read-Only Endpoint](${base}/api/mcp): Informasi capabilities dan ringkasan layanan dalam format JSON.`,
    ""
  );

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
