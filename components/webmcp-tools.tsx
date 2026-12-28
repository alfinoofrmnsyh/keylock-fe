"use client";

import { useEffect } from "react";
import { BUSINESS_INFO, type ServiceTypeKey } from "@/lib/business-info";
import type { Locale } from "@/lib/seo";

interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args?: Record<string, unknown>) => Promise<unknown> | unknown;
}

interface ModelContextApi {
  registerTool: (tool: WebMcpToolDefinition) => void;
  unregisterTool?: (name: string) => void;
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: ModelContextApi;
}

const VALID_SERVICE_TYPES: readonly ServiceTypeKey[] = [
  "forklift_rental",
  "forklift_sales",
  "pallet_racking",
  "material_handling",
];

const SERVICE_LABELS: Record<ServiceTypeKey, string> = {
  forklift_rental: "Sewa Forklift (Promo Rp 8.000.000/bulan)",
  forklift_sales: "Penjualan Forklift",
  pallet_racking: "Sistem Pallet Racking Gudang",
  material_handling: "Material Handling Equipment (Hand Stacker / Pallet Mover)",
};

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, maxLength);
}

export function WebMcpTools({ locale = "id" }: { locale?: Locale }) {
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !("modelContext" in navigator) ||
      typeof (navigator as NavigatorWithModelContext).modelContext?.registerTool !== "function"
    ) {
      return;
    }

    const modelContext = (navigator as NavigatorWithModelContext).modelContext!;
    const registeredNames: string[] = [];

    const safeRegister = (tool: WebMcpToolDefinition) => {
      try {
        modelContext.registerTool(tool);
        registeredNames.push(tool.name);
      } catch {
        // Ignore duplicate registration or browser policy errors
      }
    };

    safeRegister({
      name: "request_quote",
      description:
        "Prepare a quotation inquiry for PT Key Lock Indonesia and open a pre-filled WhatsApp message or navigate to the official contact page.",
      inputSchema: {
        type: "object",
        properties: {
          serviceType: {
            type: "string",
            enum: [...VALID_SERVICE_TYPES],
            description:
              "Service category: forklift_rental, forklift_sales, pallet_racking, or material_handling.",
          },
          location: {
            type: "string",
            description: "Target industrial location (e.g., Karawang, Cikarang, Bekasi).",
          },
          notes: {
            type: "string",
            description: "Additional requirements such as capacity, rental duration, or quantity.",
          },
        },
        required: ["serviceType"],
        additionalProperties: false,
      },
      execute: (args?: Record<string, unknown>) => {
        const rawService = typeof args?.serviceType === "string" ? args.serviceType : "";
        const serviceType: ServiceTypeKey = (VALID_SERVICE_TYPES as readonly string[]).includes(
          rawService
        )
          ? (rawService as ServiceTypeKey)
          : "forklift_rental";

        const location = sanitizeText(args?.location, 120);
        const notes = sanitizeText(args?.notes, 500);

        const messageParts = [
          `Halo ${BUSINESS_INFO.legalName}, saya ingin meminta penawaran untuk layanan ${SERVICE_LABELS[serviceType]}.`,
          location ? `Lokasi: ${location}.` : "",
          notes ? `Catatan: ${notes}.` : "",
        ].filter(Boolean);

        const whatsappUrl = `${BUSINESS_INFO.whatsappUrl}?text=${encodeURIComponent(
          messageParts.join(" ")
        )}`;
        const contactUrl = `${BUSINESS_INFO.siteUrl}/${locale}/contact`;

        const popup = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        if (!popup) {
          window.location.assign(`/${locale}/contact`);
        }

        return {
          status: "ok",
          company: BUSINESS_INFO.legalName,
          serviceType,
          location: location || null,
          whatsappUrl,
          contactUrl,
          openedWhatsApp: Boolean(popup),
        };
      },
    });

    safeRegister({
      name: "get_keylock_services",
      description:
        "Return structured JSON containing PT Key Lock Indonesia services, industrial coverage areas, active forklift rental promotion (Rp 8.000.000/month), and official business contacts.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => ({
        company: BUSINESS_INFO.legalName,
        website: BUSINESS_INFO.siteUrl,
        languages: [...BUSINESS_INFO.locales],
        areaServed: [...BUSINESS_INFO.areaServed],
        activePromo: {
          service: BUSINESS_INFO.promo.service,
          priceIdr: BUSINESS_INFO.promo.priceIdr,
          priceDisplay: BUSINESS_INFO.promo.priceFormatted,
          summary: BUSINESS_INFO.promo.summary[locale] || BUSINESS_INFO.promo.summary.id,
        },
        services: BUSINESS_INFO.services.map((service) => ({
          id: service.id,
          name: service.name[locale] || service.name.id,
          description: service.description[locale] || service.description.id,
        })),
        contact: {
          address: BUSINESS_INFO.address.fullText,
          telephone: BUSINESS_INFO.telephone,
          whatsappUrl: BUSINESS_INFO.whatsappUrl,
          email: BUSINESS_INFO.email,
          contactPage: `${BUSINESS_INFO.siteUrl}/${locale}/contact`,
        },
      }),
    });

    return () => {
      if (typeof modelContext.unregisterTool === "function") {
        for (const name of registeredNames) {
          try {
            modelContext.unregisterTool(name);
          } catch {
            // Ignore cleanup errors
          }
        }
      }
    };
  }, [locale]);

  return null;
}
