"use client";

import React from "react";
import { useLang } from "./LanguageProvider";

export function LoadingSkeleton({ title }: { title?: string }) {
  const { t } = useLang();

  return (
    <div className="container" style={{ paddingBlock: "48px" }}>
      <div className="sci-card" role="status" aria-live="polite">
        <span className="sci-code">
          {t("ORIGEMUS // LOADING", "ORIGEMUS // YÜKLENİYOR")}
        </span>
        {title && <h3>{title}</h3>}
        <p className="muted">
          {t("Preparing page content...", "Sayfa içeriği hazırlanıyor...")}
        </p>
      </div>
    </div>
  );
}
