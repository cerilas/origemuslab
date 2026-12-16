export const CONSENT_COOKIE = "origemus_cookie_consent";
export const VISITOR_COOKIE = "origemus_vid";
export const SESSION_STORAGE_KEY = "origemus_sid";
export const CONSENT_EVENT = "origemus-consent-change";
export const OPEN_CONSENT_EVENT = "origemus-open-cookie-banner";

export type ConsentState = "unset" | "accepted" | "rejected";

const SIX_MONTHS_SECONDS = 60 * 60 * 24 * 180;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === "undefined") return;
  const secureAttr =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secureAttr}`;
}

export function subscribeConsent(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(CONSENT_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CONSENT_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function readConsent(): ConsentState {
  if (typeof window === "undefined") return "unset";
  const fromCookie = readCookie(CONSENT_COOKIE);
  if (fromCookie === "accepted" || fromCookie === "rejected") {
    return fromCookie;
  }
  try {
    const fromStorage = localStorage.getItem(CONSENT_COOKIE);
    if (fromStorage === "accepted" || fromStorage === "rejected") {
      writeCookie(CONSENT_COOKIE, fromStorage, SIX_MONTHS_SECONDS);
      return fromStorage;
    }
  } catch {
    // ignore storage access issues
  }
  return "unset";
}

export function setConsent(next: "accepted" | "rejected"): void {
  if (typeof window === "undefined") return;
  writeCookie(CONSENT_COOKIE, next, SIX_MONTHS_SECONDS);
  try {
    localStorage.setItem(CONSENT_COOKIE, next);
  } catch {
    // ignore
  }

  if (next === "rejected") {
    writeCookie(VISITOR_COOKIE, "", 0);
    try {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore
    }
  }

  window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function openCookiePreferences(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

function randomId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateVisitorId(): string {
  if (readConsent() !== "accepted") return "";
  const existing = readCookie(VISITOR_COOKIE);
  if (existing && existing.length >= 8 && existing.length <= 80) {
    return existing;
  }
  const fresh = randomId();
  writeCookie(VISITOR_COOKIE, fresh, SIX_MONTHS_SECONDS);
  return fresh;
}

export function getOrCreateSessionId(): string {
  if (readConsent() !== "accepted") return "";
  try {
    const existing = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.length >= 8 && existing.length <= 80) {
      return existing;
    }
    const fresh = randomId();
    sessionStorage.setItem(SESSION_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return randomId();
  }
}
