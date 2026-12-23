"use client";

import React from "react";
import { useLang } from "./LanguageProvider";

export function LoadingSkeleton({ title }: { title?: string }) {
  const { t } = useLang();

  return (
    <div
      className="loading-shell"
      role="status"
      aria-live="polite"
      aria-label={t("Loading page content", "Sayfa içeriği yükleniyor")}
    >
      <div className="loading-top-bar" aria-hidden="true" />

      <div className="container loading-container">
        <div className="loading-hero-card">
          <div className="loading-orbit-wrap" aria-hidden="true">
            <span className="loading-orbit-ring" />
            <span className="loading-orbit-ring loading-orbit-ring-inner" />
            <span className="loading-orbit-core" />
          </div>
          <div className="loading-hero-meta">
            <div className="loading-badge-row">
              <span className="loading-pulse-dot" aria-hidden="true" />
              <span className="mono loading-kicker">
                {title || "ORIGEMUS"}
              </span>
            </div>
            <div className="loading-shimmer-line is-title" aria-hidden="true" />
            <div className="loading-shimmer-line is-sub" aria-hidden="true" />
          </div>
        </div>

        <div className="loading-shimmer-grid" aria-hidden="true">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="loading-shimmer-card">
              <div className="loading-shimmer-thumb" />
              <div className="loading-shimmer-line is-short" />
              <div className="loading-shimmer-line is-title" />
              <div className="loading-shimmer-line" />
              <div className="loading-shimmer-line is-mid" />
            </div>
          ))}
        </div>

        <span className="visually-hidden">
          {t("Loading...", "Yükleniyor...")}
        </span>
      </div>
    </div>
  );
}
