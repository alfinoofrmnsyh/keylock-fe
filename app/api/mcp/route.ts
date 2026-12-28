import { NextResponse } from "next/server";
import { BUSINESS_INFO } from "@/lib/business-info";

export const dynamic = "force-static";

export function GET() {
  const siteUrl = BUSINESS_INFO.siteUrl;

  const payload = {
    status: "ok",
    mode: "read-only",
    protocolVersion: "2025-06-18",
    serverInfo: {
      name: "pt-keylock-indonesia",
      title: BUSINESS_INFO.legalName,
      version: "1.0.0",
    },
    capabilities: {
      tools: {
        listChanged: false,
      },
      resources: {
        subscribe: false,
        listChanged: false,
      },
      prompts: {
        listChanged: false,
      },
    },
    tools: [
      {
        name: "get_keylock_services",
        description:
          "Provides structured service, active forklift rental promo (Rp 8.000.000/month), service area, and official contact details for PT Key Lock Indonesia.",
        readOnly: true,
      },
      {
        name: "request_quote",
        description:
          "Prepares a quotation inquiry via WhatsApp or the official contact page for forklift rental, forklift sales, pallet racking, or material handling.",
        readOnly: true,
      },
    ],
    resources: [
      {
        uri: `${siteUrl}/llms.txt`,
        name: "llms.txt",
        mimeType: "text/plain",
      },
      {
        uri: `${siteUrl}/sitemap.xml`,
        name: "sitemap.xml",
        mimeType: "application/xml",
      },
    ],
    organization: {
      name: BUSINESS_INFO.legalName,
      website: siteUrl,
      languages: [...BUSINESS_INFO.locales],
      address: BUSINESS_INFO.address.fullText,
      telephone: BUSINESS_INFO.telephone,
      whatsappUrl: BUSINESS_INFO.whatsappUrl,
      email: BUSINESS_INFO.email,
      areaServed: [...BUSINESS_INFO.areaServed],
      activePromo: {
        service: BUSINESS_INFO.promo.service,
        priceIdr: BUSINESS_INFO.promo.priceIdr,
        priceDisplay: BUSINESS_INFO.promo.priceFormatted,
      },
      services: BUSINESS_INFO.services.map((s) => ({
        id: s.id,
        name: s.name.id,
        description: s.description.id,
      })),
    },
  };

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
