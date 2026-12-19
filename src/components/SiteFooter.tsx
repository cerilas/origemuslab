"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, ArrowUpRight, Cookie, Mail, MapPin, Moon, Sun } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { OrigemusWordmark } from "./OrigemusLogo";
import { openCookiePreferences } from "@/lib/consent";
import type { GlobalSettings } from "@/lib/types";

export function SiteFooter({
  global,
  lastUpdated,
  highlightsNav,
}: {
  global: GlobalSettings;
  lastUpdated: string;
  highlightsNav?: { en: string; tr: string };
}) {
  const { lang, setLang, theme, toggleTheme, t } = useLang();

  const researchLinks = [
    { href: "/research-programs", en: "Research Programs", tr: "Araştırma Programları" },
    { href: "/projects", en: "Projects & Demos", tr: "Projeler & Demolar" },
    { href: "/model-library", en: "Model Library", tr: "Model Kütüphanesi" },
    { href: "/training-consulting", en: "Training & Consulting", tr: "Eğitim & Danışmanlık" },
  ];

  const labLinks = [
    { href: "/publications", en: "Publications", tr: "Yayınlar" },
    {
      href: "/highlights",
      en: highlightsNav?.en || "Highlights",
      tr: highlightsNav?.tr || "Gündem",
    },
    { href: "/courses", en: "Courses & Modules", tr: "Dersler & Modüller" },
    { href: "/people", en: "People & Partners", tr: "Ekip & Ortaklar" },
    { href: "/about", en: "About Origemus", tr: "Origemus Hakkında" },
  ];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand & Mission */}
          <div className="footer-brand-col">
            <Link className="footer-brand-link" href="/" aria-label="Origemus Decision Lab Home">
              {!global.logo_url ||
              global.logo_url === "/logo.png" ||
              global.logo_url === "/logo.svg" ? (
                <OrigemusWordmark width={186} className="footer-wordmark" />
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={global.logo_url}
                    alt={`${global.brand_name} Logo`}
                    width={32}
                    height={32}
                  />
                  <span className="brand-name-wrap">
                    <span className="brand-name">{global.brand_name || "ORIGEMUS"}</span>
                    <span className="brand-sub mono">DECISION LAB</span>
                  </span>
                </>
              )}
            </Link>

            <p className="footer-tagline">
              {t(global.brand_tagline_en, global.brand_tagline_tr)}
            </p>

            <div className="footer-cta-row">
              {global.contact_email && (
                <a
                  href={`mailto:${global.contact_email}`}
                  className="footer-chip-link mono"
                >
                  <Mail size={13} aria-hidden="true" />
                  <span>{global.contact_email}</span>
                </a>
              )}
              <Link href="/contact" className="footer-chip-link footer-chip-accent">
                <span>{t("Collaborate", "İletişime Geç")}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Research Column */}
          <nav className="footer-nav-col" aria-label={t("Research", "Araştırma")}>
            <h2 className="footer-col-title mono">{t("Research", "Araştırma")}</h2>
            <ul className="footer-nav-list">
              {researchLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{t(item.en, item.tr)}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Outputs & Lab Column */}
          <nav className="footer-nav-col" aria-label={t("Outputs & Lab", "Çıktılar & Ekip")}>
            <h2 className="footer-col-title mono">
              {t("Outputs & Lab", "Çıktılar & Ekip")}
            </h2>
            <ul className="footer-nav-list">
              {labLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{t(item.en, item.tr)}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Location & Meta Column */}
          <div className="footer-nav-col">
            <h2 className="footer-col-title mono">{t("Location", "Konum")}</h2>
            <div className="footer-info-block">
              <p className="footer-info-line">
                <MapPin size={14} style={{ color: "var(--accent)", flexShrink: 0, marginTop: "2px" }} aria-hidden="true" />
                <span>{t(global.contact_address_en, global.contact_address_tr)}</span>
              </p>
              <p className="footer-response-note">
                {t(global.contact_response_en, global.contact_response_tr)}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Utility Bar */}
        <div className="footer-bottom">
          <div className="footer-meta">
            <span>{t(global.footer_copyright_en, global.footer_copyright_tr)}</span>
            <span className="footer-sep" aria-hidden="true">·</span>
            <span className="mono" style={{ fontSize: "11.5px" }}>
              {t("Last updated:", "Son güncelleme:")}{" "}
              <time dateTime={lastUpdated}>{lastUpdated || "—"}</time>
            </span>
          </div>

          <div className="footer-utilities">
            <div className="footer-lang-switch" role="group" aria-label={t("Language", "Dil")}>
              <button
                type="button"
                className={lang === "en" ? "is-active" : ""}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <button
                type="button"
                className={lang === "tr" ? "is-active" : ""}
                onClick={() => setLang("tr")}
              >
                TR
              </button>
            </div>

            <button
              type="button"
              className="footer-util-btn"
              onClick={toggleTheme}
              aria-label={t("Toggle color theme", "Tema değiştir")}
            >
              {theme === "dark" ? <Sun size={13} aria-hidden="true" /> : <Moon size={13} aria-hidden="true" />}
              <span>{theme === "dark" ? t("Light", "Açık") : t("Dark", "Koyu")}</span>
            </button>

            <Link href="/admin" className="footer-util-btn mono">
              {t("Admin", "Yönetim")}
            </Link>

            <button
              type="button"
              className="footer-util-btn"
              onClick={openCookiePreferences}
              aria-label={t("Cookie preferences", "Çerez tercihleri")}
            >
              <Cookie size={13} aria-hidden="true" />
              <span>{t("Cookies", "Çerezler")}</span>
            </button>

            <button
              type="button"
              className="footer-util-btn"
              onClick={scrollToTop}
              aria-label={t("Back to top", "Yukarı çık")}
            >
              <ArrowUp size={13} aria-hidden="true" />
              <span>{t("Top", "Yukarı")}</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
