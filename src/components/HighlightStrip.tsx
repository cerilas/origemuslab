"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useLang } from "./LanguageProvider";
import type { HighlightItem } from "@/lib/types";

const DISMISS_KEY = "origemus_highlight_dismissed_v2";

export function HighlightStrip({
  latest,
}: {
  latest: HighlightItem | null;
}) {
  const { t } = useLang();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        if (localStorage.getItem(DISMISS_KEY) === "1") {
          setDismissed(true);
        }
      } catch {
        // ignore
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  const handleDismiss = useCallback(() => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  }, []);

  if (dismissed || !latest) return null;

  const title = t(latest.title_en, latest.title_tr);
  const dateStr = latest.date_iso ? ` (${latest.date_iso})` : "";

  return (
    <section className="highlight-strip" aria-label="Latest Highlight">
      <div className="container highlight-inner">
        <p className="highlight-text">
          <span className="hl-mono">
            {t("Latest update", "Son güncelleme")}
          </span>
          <span>
            {title}
            {dateStr}
          </span>
        </p>

        <div className="hl-actions">
          <Link className="hl-link" href="/highlights">
            <span>{t("Open Highlights", "Gündem")}</span>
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
