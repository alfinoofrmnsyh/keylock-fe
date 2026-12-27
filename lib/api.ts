export function getApiBaseUrl(): string {
  const serverRaw =
    typeof window === "undefined" ? process.env.API_URL?.trim() || "" : "";
  const raw = serverRaw || process.env.NEXT_PUBLIC_API_URL?.trim() || "";
  return raw.replace(/\/+$/, "");
}

/**
 * Safely decodes a Next.js App Router dynamic route param once.
 * Returns null for malformed percent-encoding (e.g. "%E0%A4") or path separators
 * so callers can return 404 (notFound()) instead of throwing URIError (500).
 */
export function decodeRouteParam(raw: string): string | null {
  try {
    const decoded = decodeURIComponent(raw).trim();
    if (!decoded || decoded.includes("/") || decoded.includes("\\") || decoded.includes("\0")) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

/**
 * Decodes a dynamic route param once and re-encodes it once for backend API path segments.
 * Prevents double-encoding (e.g. %2C -> %252C) and returns null on malformed input.
 */
export function encodeRouteParamForApi(raw: string): string | null {
  const decoded = decodeRouteParam(raw);
  if (decoded === null) {
    return null;
  }
  return encodeURIComponent(decoded);
}

export async function fetchApiJson<T = unknown>(
  path: string,
  options?: { timeoutMs?: number; headers?: Record<string, string>; revalidate?: number }
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: "NEXT_PUBLIC_API_URL is not configured",
    };
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  const timeoutMs = options?.timeoutMs ?? 4000;
  const fetchCacheOptions: RequestInit & { next?: { revalidate?: number } } =
    typeof options?.revalidate === "number"
      ? { next: { revalidate: options.revalidate } }
      : { cache: "no-store" };

  try {
    const res = await fetch(url, {
      ...fetchCacheOptions,
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: "application/json",
        ...options?.headers,
      },
    });

    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: `HTTP ${res.status} from ${url}`,
      };
    }

    const data = (await res.json()) as T;
    return { ok: true, status: res.status, data };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      status: 0,
      data: null,
      error: message,
    };
  }
}

export function getLocalizedField(field: unknown, locale: string): string {
  if (!field) return "";
  if (typeof field === "string") return field;
  if (typeof field === "object") {
    const record = field as Record<string, unknown>;
    const value =
      record[locale] ??
      record["id"] ??
      Object.values(record).find((v) => typeof v === "string" && v.trim().length > 0);
    return typeof value === "string" ? value : "";
  }
  return "";
}

export function resolveImageUrl(imageUrl?: string | null, fallback = "/placeholder.png"): string {
  if (!imageUrl) return fallback;
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) return fallback;
  if (imageUrl.startsWith("/")) {
    return `${baseUrl}${imageUrl}`;
  }
  return `${baseUrl}/storage/${imageUrl}`;
}

