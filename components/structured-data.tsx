import { BUSINESS_INFO } from "@/lib/business-info";
import type { Locale } from "@/lib/seo";

interface StructuredDataProps {
  locale: Locale;
}

export function StructuredData({ locale }: StructuredDataProps) {
  const siteUrl = BUSINESS_INFO.siteUrl;
  const organizationId = `${siteUrl}/#organization`;
  const localBusinessId = `${siteUrl}/#localbusiness`;
  const websiteId = `${siteUrl}/#website`;
  const logoId = `${siteUrl}/#logo`;
  const offerCatalogId = `${siteUrl}/#offer-catalog`;

  const postalAddress = {
    "@type": "PostalAddress",
    streetAddress: BUSINESS_INFO.address.streetAddress,
    addressLocality: BUSINESS_INFO.address.addressLocality,
    addressRegion: BUSINESS_INFO.address.addressRegion,
    postalCode: BUSINESS_INFO.address.postalCode,
    addressCountry: BUSINESS_INFO.address.addressCountry,
  };

  const areaServed = [
    { "@type": "City", name: "Karawang" },
    { "@type": "City", name: "Cikarang" },
    { "@type": "City", name: "Bekasi" },
    { "@type": "Place", name: "Kawasan Industri KIIC" },
    { "@type": "Place", name: "Kawasan Industri Jababeka" },
    { "@type": "Place", name: "Kawasan Industri MM2100" },
    { "@type": "AdministrativeArea", name: "Jawa Barat" },
  ];

  const organizationNode: Record<string, unknown> = {
    "@type": "Organization",
    "@id": organizationId,
    name: BUSINESS_INFO.legalName,
    alternateName: BUSINESS_INFO.brandName,
    url: siteUrl,
    logo: {
      "@type": "ImageObject",
      "@id": logoId,
      url: BUSINESS_INFO.logoUrl,
    },
    image: BUSINESS_INFO.logoUrl,
    telephone: BUSINESS_INFO.telephone,
    email: BUSINESS_INFO.email,
    address: postalAddress,
    areaServed,
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: BUSINESS_INFO.telephone,
        email: BUSINESS_INFO.email,
        contactType: "sales",
        areaServed: "ID",
        availableLanguage: ["id", "en", "zh-Hans"],
        url: `${siteUrl}/${locale}/contact`,
      },
    ],
  };

  if (BUSINESS_INFO.sameAs.length > 0) {
    organizationNode.sameAs = [...BUSINESS_INFO.sameAs];
  }

  const localBusinessNode: Record<string, unknown> = {
    "@type": "LocalBusiness",
    "@id": localBusinessId,
    name: BUSINESS_INFO.legalName,
    url: siteUrl,
    image: BUSINESS_INFO.logoUrl,
    logo: { "@id": logoId },
    telephone: BUSINESS_INFO.telephone,
    email: BUSINESS_INFO.email,
    address: postalAddress,
    areaServed,
    parentOrganization: { "@id": organizationId },
    hasOfferCatalog: { "@id": offerCatalogId },
  };

  if (BUSINESS_INFO.sameAs.length > 0) {
    localBusinessNode.sameAs = [...BUSINESS_INFO.sameAs];
  }

  const serviceItems = BUSINESS_INFO.services.map((service) => {
    const serviceNode: Record<string, unknown> = {
      "@type": "Service",
      "@id": `${siteUrl}/#service-${service.id}`,
      name: service.name[locale] || service.name.id,
      description: service.description[locale] || service.description.id,
      provider: { "@id": organizationId },
      areaServed,
      url: `${siteUrl}/${locale}/contact`,
    };

    if (service.promoPriceIdr) {
      serviceNode.offers = {
        "@type": "Offer",
        url: `${siteUrl}/${locale}/contact`,
        priceCurrency: "IDR",
        price: String(service.promoPriceIdr),
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: service.promoPriceIdr,
          priceCurrency: "IDR",
          unitCode: "MON",
          unitText: "bulan",
        },
        availability: "https://schema.org/InStock",
      };
    }

    return {
      "@type": "Offer",
      itemOffered: serviceNode,
    };
  });

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      organizationNode,
      localBusinessNode,
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: siteUrl,
        name: BUSINESS_INFO.legalName,
        alternateName: BUSINESS_INFO.brandName,
        inLanguage: ["id", "en", "zh-Hans"],
        publisher: { "@id": organizationId },
      },
      {
        "@type": "OfferCatalog",
        "@id": offerCatalogId,
        name:
          locale === "en"
            ? "Forklift, Material Handling & Warehouse Pallet Racking Services"
            : locale === "zh-Hans"
              ? "叉车、物料搬运设备及仓库托盘货架服务目录"
              : "Katalog Layanan Forklift, Material Handling & Pallet Racking",
        itemListElement: serviceItems,
      },
    ],
  };

  // Escape "<" to prevent premature </script> breakout (OWASP XSS protection)
  const serialized = JSON.stringify(graph).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
