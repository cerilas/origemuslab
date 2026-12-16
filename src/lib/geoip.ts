export interface GeoLocationInfo {
  country_code: string;
  country_name: string;
  region: string;
  city: string;
  latitude: number | null;
  longitude: number | null;
}

interface GeoCacheEntry {
  expiresAt: number;
  value: GeoLocationInfo;
}

const GEO_CACHE = new Map<string, GeoCacheEntry>();
const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const GEO_CACHE_MAX = 2000;

const TURKEY_PROVINCE_ALIASES: Record<string, string> = {
  adana: "Adana",
  adiyaman: "Adıyaman",
  afyon: "Afyonkarahisar",
  afyonkarahisar: "Afyonkarahisar",
  agri: "Ağrı",
  aksaray: "Aksaray",
  amasya: "Amasya",
  ankara: "Ankara",
  antalya: "Antalya",
  ardahan: "Ardahan",
  artvin: "Artvin",
  aydin: "Aydın",
  balikesir: "Balıkesir",
  bartin: "Bartın",
  batman: "Batman",
  bayburt: "Bayburt",
  bilecik: "Bilecik",
  bingol: "Bingöl",
  bitlis: "Bitlis",
  bolu: "Bolu",
  burdur: "Burdur",
  bursa: "Bursa",
  canakkale: "Çanakkale",
  cankiri: "Çankırı",
  corum: "Çorum",
  denizli: "Denizli",
  diyarbakir: "Diyarbakır",
  duzce: "Düzce",
  edirne: "Edirne",
  elazig: "Elazığ",
  erzincan: "Erzincan",
  erzurum: "Erzurum",
  eskisehir: "Eskişehir",
  gaziantep: "Gaziantep",
  giresun: "Giresun",
  gumushane: "Gümüşhane",
  hakkari: "Hakkâri",
  hatay: "Hatay",
  antakya: "Hatay",
  igdir: "Iğdır",
  isparta: "Isparta",
  istanbul: "İstanbul",
  izmir: "İzmir",
  kahramanmaras: "Kahramanmaraş",
  maras: "Kahramanmaraş",
  karabuk: "Karabük",
  karaman: "Karaman",
  kars: "Kars",
  kastamonu: "Kastamonu",
  kayseri: "Kayseri",
  kilis: "Kilis",
  kirikkale: "Kırıkkale",
  kirklareli: "Kırklareli",
  kirsehir: "Kırşehir",
  kocaeli: "Kocaeli",
  izmit: "Kocaeli",
  konya: "Konya",
  kutahya: "Kütahya",
  malatya: "Malatya",
  manisa: "Manisa",
  mardin: "Mardin",
  mersin: "Mersin",
  icel: "Mersin",
  mugla: "Muğla",
  mus: "Muş",
  nevsehir: "Nevşehir",
  nigde: "Niğde",
  ordu: "Ordu",
  osmaniye: "Osmaniye",
  rize: "Rize",
  sakarya: "Sakarya",
  adapazari: "Sakarya",
  samsun: "Samsun",
  sanliurfa: "Şanlıurfa",
  urfa: "Şanlıurfa",
  siirt: "Siirt",
  sinop: "Sinop",
  sirnak: "Şırnak",
  sivas: "Sivas",
  tekirdag: "Tekirdağ",
  tokat: "Tokat",
  trabzon: "Trabzon",
  tunceli: "Tunceli",
  usak: "Uşak",
  van: "Van",
  yalova: "Yalova",
  yozgat: "Yozgat",
  zonguldak: "Zonguldak",
};

function foldTurkishAscii(input: string): string {
  return input
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .replace(/Ş/g, "s")
    .replace(/ş/g, "s")
    .replace(/Ğ/g, "g")
    .replace(/ğ/g, "g")
    .replace(/Ü/g, "u")
    .replace(/ü/g, "u")
    .replace(/Ö/g, "o")
    .replace(/ö/g, "o")
    .replace(/Ç/g, "c")
    .replace(/ç/g, "c")
    .replace(/Â/g, "a")
    .replace(/â/g, "a")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\b(province|ili|il|vilayeti)\b/g, " ")
    .replace(/[^a-z]+/g, " ")
    .trim();
}

export function normalizeTurkeyProvince(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned) return "";
  const folded = foldTurkishAscii(cleaned);
  if (TURKEY_PROVINCE_ALIASES[folded]) {
    return TURKEY_PROVINCE_ALIASES[folded];
  }
  // Check individual words (e.g. "Ankara Province", "Gaziantep / Şahinbey")
  for (const part of folded.split(/\s+/)) {
    if (TURKEY_PROVINCE_ALIASES[part]) {
      return TURKEY_PROVINCE_ALIASES[part];
    }
  }
  return cleaned;
}

function isPrivateOrLocalIp(ip: string): boolean {
  const lower = ip.toLowerCase().trim();
  if (!lower) return true;
  if (
    lower === "::1" ||
    lower === "localhost" ||
    lower.startsWith("127.") ||
    lower.startsWith("10.") ||
    lower.startsWith("192.168.") ||
    lower.startsWith("169.254.") ||
    lower.startsWith("fc") ||
    lower.startsWith("fd") ||
    lower.startsWith("fe80:")
  ) {
    return true;
  }
  if (lower.startsWith("172.")) {
    const second = Number(lower.split(".")[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

function extractClientIp(headers: Headers): string {
  const candidates: string[] = [];
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) candidates.push(cfIp);
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    for (const part of forwarded.split(",")) {
      candidates.push(part);
    }
  }
  const realIp = headers.get("x-real-ip");
  if (realIp) candidates.push(realIp);

  for (const raw of candidates) {
    const ip = raw.trim().replace(/^::ffff:/i, "");
    if (ip && !isPrivateOrLocalIp(ip)) return ip;
  }
  return (candidates[0] || "").trim().replace(/^::ffff:/i, "");
}

function parseFloatOrNull(val: string | number | null | undefined): number | null {
  if (val === null || val === undefined || val === "") return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
}

function decodeHeaderValue(val: string | null): string {
  if (!val) return "";
  try {
    return decodeURIComponent(val).trim();
  } catch {
    return val.trim();
  }
}

export async function resolveGeoFromHeaders(
  headers: Headers
): Promise<GeoLocationInfo> {
  const proxyCountryCode = (
    headers.get("cf-ipcountry") ||
    headers.get("x-vercel-ip-country") ||
    ""
  )
    .trim()
    .toUpperCase();
  const proxyRegion = decodeHeaderValue(
    headers.get("cf-region") || headers.get("x-vercel-ip-country-region")
  );
  const proxyCity = decodeHeaderValue(
    headers.get("cf-ipcity") || headers.get("x-vercel-ip-city")
  );
  const proxyLat = parseFloatOrNull(
    headers.get("cf-iplatitude") || headers.get("x-vercel-ip-latitude")
  );
  const proxyLon = parseFloatOrNull(
    headers.get("cf-iplongitude") || headers.get("x-vercel-ip-longitude")
  );

  if (
    proxyCountryCode &&
    proxyCountryCode !== "XX" &&
    proxyCountryCode !== "T1" &&
    (proxyRegion || proxyCity)
  ) {
    return {
      country_code: proxyCountryCode,
      country_name: proxyCountryCode === "TR" ? "Türkiye" : proxyCountryCode,
      region:
        proxyCountryCode === "TR"
          ? normalizeTurkeyProvince(proxyRegion || proxyCity)
          : proxyRegion || proxyCity,
      city: proxyCity || proxyRegion,
      latitude: proxyLat,
      longitude: proxyLon,
    };
  }

  const ip = extractClientIp(headers);
  if (!ip || isPrivateOrLocalIp(ip)) {
    return {
      country_code: proxyCountryCode || "",
      country_name: proxyCountryCode || "Local",
      region: proxyRegion || "Local",
      city: proxyCity || "Local",
      latitude: proxyLat,
      longitude: proxyLon,
    };
  }

  const now = Date.now();
  const cached = GEO_CACHE.get(ip);
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  let resolved: GeoLocationInfo | null = null;

  try {
    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,country_code,region,city,latitude,longitude`,
      { signal: AbortSignal.timeout(2500) }
    );
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country?: string;
        country_code?: string;
        region?: string;
        city?: string;
        latitude?: number;
        longitude?: number;
      };
      if (data.success && data.country_code) {
        const cc = data.country_code.toUpperCase();
        const regionRaw = data.region || data.city || "";
        resolved = {
          country_code: cc,
          country_name: cc === "TR" ? "Türkiye" : data.country || cc,
          region: cc === "TR" ? normalizeTurkeyProvince(regionRaw) : regionRaw,
          city: data.city || data.region || "",
          latitude: parseFloatOrNull(data.latitude),
          longitude: parseFloatOrNull(data.longitude),
        };
      }
    }
  } catch {
    // fallback below
  }

  if (!resolved) {
    try {
      const res = await fetch(
        `https://get.geojs.io/v1/ip/geo/${encodeURIComponent(ip)}.json`,
        { signal: AbortSignal.timeout(2500) }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          country?: string;
          country_code?: string;
          region?: string;
          city?: string;
          latitude?: string;
          longitude?: string;
        };
        if (data.country_code) {
          const cc = data.country_code.toUpperCase();
          const regionRaw = data.region || data.city || "";
          resolved = {
            country_code: cc,
            country_name: cc === "TR" ? "Türkiye" : data.country || cc,
            region: cc === "TR" ? normalizeTurkeyProvince(regionRaw) : regionRaw,
            city: data.city || data.region || "",
            latitude: parseFloatOrNull(data.latitude),
            longitude: parseFloatOrNull(data.longitude),
          };
        }
      }
    } catch {
      // ignore network failure
    }
  }

  const finalGeo: GeoLocationInfo = resolved || {
    country_code: proxyCountryCode || "",
    country_name: proxyCountryCode === "TR" ? "Türkiye" : proxyCountryCode || "Unknown",
    region:
      proxyCountryCode === "TR"
        ? normalizeTurkeyProvince(proxyRegion || proxyCity)
        : proxyRegion || proxyCity,
    city: proxyCity || proxyRegion,
    latitude: proxyLat,
    longitude: proxyLon,
  };

  if (GEO_CACHE.size >= GEO_CACHE_MAX) {
    const firstKey = GEO_CACHE.keys().next().value;
    if (firstKey) GEO_CACHE.delete(firstKey);
  }
  GEO_CACHE.set(ip, { expiresAt: now + GEO_CACHE_TTL_MS, value: finalGeo });
  return finalGeo;
}

export function parseUserAgent(ua: string): {
  device_type: "desktop" | "mobile" | "tablet";
  browser: string;
  isBot: boolean;
} {
  const lower = ua.toLowerCase();
  const isBot =
    /(bot|crawler|spider|slurp|headless|lighthouse|pingdom|uptimerobot|curl|wget|python-requests)/i.test(
      lower
    );

  let device_type: "desktop" | "mobile" | "tablet" = "desktop";
  if (/(ipad|tablet|playbook|silk)|(android(?!.*mobi))/i.test(lower)) {
    device_type = "tablet";
  } else if (/(mobi|iphone|ipod|android|blackberry|iemobile)/i.test(lower)) {
    device_type = "mobile";
  }

  let browser = "Other";
  if (lower.includes("edg/")) browser = "Edge";
  else if (lower.includes("opr/") || lower.includes("opera")) browser = "Opera";
  else if (lower.includes("chrome/") && !lower.includes("chromium")) browser = "Chrome";
  else if (lower.includes("firefox/")) browser = "Firefox";
  else if (lower.includes("safari/") && !lower.includes("chrome/")) browser = "Safari";

  return { device_type, browser, isBot };
}

export function normalizeReferrer(rawRef: string, currentHost: string): string {
  const trimmed = rawRef.trim();
  if (!trimmed) return "Direct";
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, "").toLowerCase();
    const cur = currentHost.replace(/^www\./i, "").split(":")[0].toLowerCase();
    if (!host || host === cur) return "Direct";
    if (host.includes("google.")) return "Google";
    if (host.includes("bing.com")) return "Bing";
    if (host.includes("yandex.")) return "Yandex";
    if (host.includes("duckduckgo.com")) return "DuckDuckGo";
    if (host.includes("linkedin.com") || host === "lnkd.in") return "LinkedIn";
    if (host === "t.co" || host.includes("twitter.com") || host === "x.com") return "X / Twitter";
    if (host.includes("scholar.google.")) return "Google Scholar";
    if (host.includes("orcid.org")) return "ORCID";
    if (host.includes("github.com")) return "GitHub";
    return host;
  } catch {
    return "Direct";
  }
}
