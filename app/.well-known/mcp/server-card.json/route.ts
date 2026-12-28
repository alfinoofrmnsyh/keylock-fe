import { NextResponse } from "next/server";
import { BUSINESS_INFO } from "@/lib/business-info";

export const dynamic = "force-static";

export function GET() {
  const siteUrl = BUSINESS_INFO.siteUrl;
  const endpointUrl = `${siteUrl}/api/mcp`;

  const serverCard = {
    $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
    version: "1.0",
    protocolVersion: "2025-06-18",
    name: "pt-keylock-indonesia",
    title: BUSINESS_INFO.legalName,
    description:
      "Official read-only MCP metadata and service directory for PT Key Lock Indonesia — forklift rental (promo IDR 8,000,000/month), forklift sales, material handling equipment, and warehouse pallet racking in Karawang, Cikarang, Bekasi, and West Java.",
    serverInfo: {
      name: "pt-keylock-indonesia",
      title: BUSINESS_INFO.legalName,
      version: "1.0.0",
    },
    endpoint: endpointUrl,
    transport: {
      type: "streamable-http",
      endpoint: "/api/mcp",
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
    authentication: {
      required: false,
    },
    documentationUrl: `${siteUrl}/llms.txt`,
    websiteUrl: siteUrl,
    contact: {
      email: BUSINESS_INFO.email,
      telephone: BUSINESS_INFO.telephone,
      url: `${siteUrl}/id/contact`,
    },
  };

  return NextResponse.json(serverCard, {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
