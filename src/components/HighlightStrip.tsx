"use client";

import React, { useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useLang } from "./LanguageProvider";
import type { HighlightItem, HighlightsConfig } from "@/lib/types";

const STRIP_EVENT = "origemus-hl-strip-change";

function subscribeStrip(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STRIP_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STRIP_EVENT, callback);
  };
}

function readDismissed(storageKey: string): boolean {
  if (!storageKey) return false;
  try {
    return localStorage.getItem(storageKey) === "1";
  } catch {
    return false;
  }
}

export function HighlightStrip({
  latest,
  config,
}: {
  latest: HighlightItem | null;
  config?: HighlightsConfig;
}) {
  const { t } = useLang();

  const dismissKey = latest
    ? `origemus_hl_dismissed_${latest.id}_${latest.date_iso}_${latest.title_en.slice(0, 24)}`
    : "";

  const dismissed = useSyncExternalStore(
    subscribeStrip,
    () => readDismissed(dismissKey),
    () => false
  );

  const handleDismiss = useCallback(() => {
    if (!dismissKey) return;
    try {
      localStorage.setItem(dismissKey, "1");
      window.dispatchEvent(new Event(STRIP_EVENT));
    } catch {
      // ignore
    }
  }, [dismissKey]);

  if (config && config.banner_enabled === false) return null;
  if (dismissed || !latest) return null;

  const title = t(latest.title_en, latest.title_tr);
  const dateLabel = latest.date_display || latest.date_iso;
  const dateStr = dateLabel ? ` (${dateLabel})` : "";
  const badgeText = t(
    config?.banner_label_en || "Latest update",
    config?.banner_label_tr || "Son duyuru"
  );
  const ctaText = t(
    config?.banner_cta_en || "Open Highlights",
    config?.banner_cta_tr || "Gündem"
  );

  return (
    <section className="highlight-strip" aria-label="Latest Highlight">
      <div className="container highlight-inner">
        <p className="highlight-text">
          <span className="hl-mono">{badgeText}</span>
          <span>
            {title}
            {dateStr}
          </span>
        </p>

        <div className="hl-actions">
          <Link className="hl-link" href={`/highlights#hl-${latest.id}`}>
            <span>{ctaText}</span>
            <ArrowRight size={13} />
          </Link>
          <button
            type="button"
            className="hl-dismiss"
            aria-label={t("Dismiss update banner", "Duyuruyu kapat")}
            onClick={handleDismiss}
          >
            <X size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
