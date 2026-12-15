"use client";

import React from "react";
import Link from "next/link";
import { useLang } from "./LanguageProvider";
import type { GlobalSettings } from "@/lib/types";

export function SiteFooter({
  global,
  lastUpdated,
}: {
  global: GlobalSettings;
  lastUpdated: string;
}) {
  const { t } = useLang();

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-meta">
          <p>{t(global.footer_copyright_en, global.footer_copyright_tr)}</p>
          <p className="mt-1 mono" style={{ fontSize: "12px" }}>
            {t("Last updated:", "Son güncelleme:")}{" "}
            <time dateTime={lastUpdated}>{lastUpdated || "—"}</time>
          </p>
        </div>

        <div className="footer-links">
          <Link href="/model-library">
            {t("Model Library", "Model Kütüphanesi")}
          </Link>
          <Link href="/projects">{t("Projects", "Projeler")}</Link>
          <Link href="/highlights">{t("Highlights", "Gündem")}</Link>
          <Link href="/contact">{t("Contact", "İletişim")}</Link>
          <Link href="/admin">{t("Admin", "Yönetim")}</Link>
        </div>
      </div>
    </footer>
  );
}
