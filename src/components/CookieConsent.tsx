"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Cookie, X } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import {
  type ConsentState,
  OPEN_CONSENT_EVENT,
  readConsent,
  setConsent,
  subscribeConsent,
} from "@/lib/consent";

function getServerConsentSnapshot(): ConsentState | "pending" {
  return "pending";
}

export function CookieConsent() {
  const { t } = useLang();
  const consent = useSyncExternalStore<ConsentState | "pending">(
    subscribeConsent,
    readConsent,
    getServerConsentSnapshot
  );
  const [forceOpen, setForceOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setForceOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, onOpen);
  }, []);

  if (consent === "pending") return null;
  const visible = forceOpen || consent === "unset";
  if (!visible) return null;

  const choose = (choice: "accepted" | "rejected") => {
    setConsent(choice);
    setForceOpen(false);
  };

  return (
    <aside
      className="cookie-banner"
      role="dialog"
      aria-live="polite"
      aria-label={t("Cookie preferences", "Çerez tercihleri")}
    >
      <div className="cookie-banner-head">
        <span className="cookie-banner-title">
          <Cookie size={15} style={{ color: "var(--accent)", flexShrink: 0 }} aria-hidden="true" />
          <span>{t("Cookie Preferences", "Çerez Tercihleri")}</span>
        </span>
        {consent !== "unset" && (
          <button
            type="button"
            className="cookie-banner-close"
            onClick={() => setForceOpen(false)}
            aria-label={t("Close", "Kapat")}
          >
            <X size={14} aria-hidden="true" />
          </button>
        )}
      </div>

      <p className="cookie-banner-text">
        {t(
          "We use essential cookies for language/theme preferences and optional analytics cookies to understand visit duration and reader locations anonymously. No personal data is shared.",
          "Dil/tema tercihleriniz için zorunlu çerezler; ziyaret süresini ve okuyucu bölgelerini anonim olarak anlayabilmek için isteğe bağlı istatistik çerezleri kullanıyoruz."
        )}
      </p>

      {consent !== "unset" && (
        <div className="cookie-banner-status">
          {t("Current choice:", "Mevcut tercih:")}{" "}
          <strong>
            {consent === "accepted"
              ? t("Accepted", "Kabul edildi")
              : t("Essential only", "Yalnızca zorunlu")}
          </strong>
        </div>
      )}

      <div className="cookie-banner-actions">
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={() => choose("accepted")}
        >
          {t("Accept Analytics", "Kabul Et")}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={() => choose("rejected")}
        >
          {t("Essential Only", "Reddet")}
        </button>
      </div>
    </aside>
  );
}
