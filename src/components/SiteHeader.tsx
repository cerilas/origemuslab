"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronDown,
  Cpu,
  FileText,
  GraduationCap,
  Layers,
  Menu,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from "lucide-react";
import { useLang } from "./LanguageProvider";
import { CommandSearchModal } from "./CommandSearchModal";
import { OrigemusLogo, OrigemusWordmark } from "./OrigemusLogo";
import type { GlobalSettings } from "@/lib/types";

interface NavDropdownItem {
  href: string;
  en: string;
  tr: string;
  descEn: string;
  descTr: string;
  icon: React.ReactNode;
}

const RESEARCH_MENU: NavDropdownItem[] = [
  {
    href: "/research-programs",
    en: "Research Programs",
    tr: "Araştırma Programları",
    descEn: "Six core decision-science research pillars",
    descTr: "Altı temel karar bilimi araştırma programı",
    icon: <Layers size={16} />,
  },
  {
    href: "/projects",
    en: "Projects & Demos",
    tr: "Projeler & Demolar",
    descEn: "21 applied experiments & interactive scenarios",
    descTr: "21 uygulamalı deney ve senaryo çalışması",
    icon: <Cpu size={16} />,
  },
  {
    href: "/model-library",
    en: "Model Library",
    tr: "Model Kütüphanesi",
    descEn: "KTAP, UAV frameworks, GPR surrogates & DEA",
    descTr: "KTAP, UAV çerçeveleri, GPR surrogate & DEA",
    icon: <BookOpen size={16} />,
  },
];

const OUTPUTS_MENU: NavDropdownItem[] = [
  {
    href: "/publications",
    en: "Publications",
    tr: "Yayınlar",
    descEn: "Journal articles, book chapters, conferences & theses",
    descTr: "Makaleler, kitap bölümleri, bildiriler & tezler",
    icon: <FileText size={16} />,
  },
  {
    href: "/highlights",
    en: "Highlights",
    tr: "Gündem",
    descEn: "Latest updates, announcements, events & calls",
    descTr: "Son güncellemeler, duyurular, etkinlikler & çağrılar",
    icon: <Sparkles size={16} />,
  },
  {
    href: "/courses",
    en: "Courses & Modules",
    tr: "Dersler & Modüller",
    descEn: "Interactive study portals, labs & courseware",
    descTr: "Etkileşimli ders portalları, lab ve çalışma modülleri",
    icon: <GraduationCap size={16} />,
  },
];

const MOBILE_GROUPS: Array<{
  id: string;
  en: string;
  tr: string;
  links: Array<{ href: string; en: string; tr: string }>;
}> = [
  {
    id: "core",
    en: "Overview",
    tr: "Genel",
    links: [
      { href: "/", en: "Home", tr: "Ana Sayfa" },
      { href: "/about", en: "About Origemus", tr: "Origemus Hakkında" },
    ],
  },
  {
    id: "research",
    en: "Research",
    tr: "Araştırma",
    links: [
      {
        href: "/research-programs",
        en: "Research Programs",
        tr: "Araştırma Programları",
      },
      { href: "/projects", en: "Projects & Demos", tr: "Projeler & Demolar" },
      { href: "/model-library", en: "Model Library", tr: "Model Kütüphanesi" },
    ],
  },
  {
    id: "outputs",
    en: "Outputs & Lab",
    tr: "Çıktılar & Ekip",
    links: [
      { href: "/publications", en: "Publications", tr: "Yayınlar" },
      { href: "/highlights", en: "Highlights", tr: "Gündem" },
      { href: "/courses", en: "Courses & Modules", tr: "Dersler & Modüller" },
      { href: "/people", en: "People", tr: "Ekip" },
      {
        href: "/training-consulting",
        en: "Training & Consulting",
        tr: "Eğitim & Danışmanlık",
      },
      { href: "/contact", en: "Contact", tr: "İletişim" },
    ],
  },
];

export function SiteHeader({
  global,
  highlightsNav,
  courseCategories = [],
}: {
  global: GlobalSettings;
  highlightsNav?: { en: string; tr: string };
  courseCategories?: Array<{ category: string; count: number }>;
}) {
  const pathname = usePathname();
  const { lang, setLang, theme, toggleTheme, t } = useLang();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<"research" | "outputs" | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [memberName, setMemberName] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    const syncMember = () => {
      fetch("/api/member/me")
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { authenticated?: boolean; member?: { full_name?: string } } | null) => {
          if (!active) return;
          setMemberName(
            d?.authenticated && d.member?.full_name
              ? d.member.full_name.split(" ")[0]
              : null
          );
        })
        .catch(() => {});
    };
    syncMember();
    window.addEventListener("origemus-member-change", syncMember);
    return () => {
      active = false;
      window.removeEventListener("origemus-member-change", syncMember);
    };
  }, []);

  const openDropdown = (menu: "research" | "outputs") => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenMenu(menu);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
      closeTimerRef.current = null;
    }, 180);
  };

  const closeDropdownNow = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setOpenMenu(null);
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        closeDropdownNow();
        setMobileOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeDropdownNow();
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const isResearchActive =
    pathname.startsWith("/research-programs") ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/model-library");
  const isOutputsActive =
    pathname.startsWith("/publications") ||
    pathname.startsWith("/highlights") ||
    pathname.startsWith("/courses");

  return (
    <>
      <header ref={headerRef} className="site-header">
        <div className="header-inner">
          <Link className="logo-area" href="/" aria-label="Origemus Decision Lab Home">
            {!global.logo_url ||
            global.logo_url === "/logo.png" ||
            global.logo_url === "/logo.svg" ? (
              <>
                <OrigemusWordmark width={186} className="header-wordmark" />
                <OrigemusLogo size={34} className="header-emblem-compact" />
              </>
            ) : (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={global.logo_url}
                  alt={`${global.brand_name} Logo`}
                  width={34}
                  height={34}
                />
                <span className="brand-name-wrap">
                  <span className="brand-name">{global.brand_name || "ORIGEMUS"}</span>
                  <span className="brand-sub mono">DECISION LAB</span>
                </span>
              </>
            )}
          </Link>

          <nav className="main-nav" aria-label="Primary">
            <Link
              href="/"
              className="nav-pill-link"
              aria-current={pathname === "/" ? "page" : undefined}
            >
              {pathname === "/" && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span style={{ position: "relative" }}>
                {t("Home", "Ana Sayfa")}
              </span>
            </Link>

            <Link
              href="/about"
              className="nav-pill-link"
              aria-current={pathname.startsWith("/about") ? "page" : undefined}
            >
              {pathname.startsWith("/about") && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span style={{ position: "relative" }}>
                {t("About", "Hakkında")}
              </span>
            </Link>

            {/* Research Mega-Dropdown */}
            <div
              className="nav-dropdown-wrap"
              onMouseEnter={() => openDropdown("research")}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                className={`nav-pill-link nav-dropdown-trigger ${
                  isResearchActive ? "is-current-group" : ""
                }`}
                aria-expanded={openMenu === "research"}
                onClick={() =>
                  openMenu === "research"
                    ? closeDropdownNow()
                    : openDropdown("research")
                }
              >
                {isResearchActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-bg"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {t("Research", "Araştırma")}
                  <ChevronDown
                    size={13}
                    style={{
                      transform:
                        openMenu === "research" ? "rotate(180deg)" : "none",
                      transition: "transform 0.18s ease",
                    }}
                  />
                </span>
              </button>

              <AnimatePresence>
                {openMenu === "research" && (
                  <div
                    className="mega-menu-shell"
                    onMouseEnter={() => openDropdown("research")}
                    onMouseLeave={scheduleCloseDropdown}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.985 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="mega-menu"
                    >
                      <div className="mega-grid">
                        <div className="mega-items">
                          {RESEARCH_MENU.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              className="mega-item"
                              onClick={closeDropdownNow}
                            >
                              <span className="mega-icon">{item.icon}</span>
                              <span>
                                <strong className="mega-title">
                                  {t(item.en, item.tr)}
                                </strong>
                                <span className="mega-desc">
                                  {t(item.descEn, item.descTr)}
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                        <Link
                          href="/projects#uav"
                          className="mega-visual-card"
                          onClick={closeDropdownNow}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="/img/visuals/lab-uav.jpg"
                            alt="Origemus Multi-UAV & Decision Lab"
                          />
                          <div className="mega-visual-overlay">
                            <span className="sci-code">FEATURED LAB</span>
                            <strong>
                              {t(
                                "Multi-UAV & Strategic Systems",
                                "Çoklu UAV & Stratejik Sistemler"
                              )}
                            </strong>
                          </div>
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Outputs Mega-Dropdown */}
            <div
              className="nav-dropdown-wrap"
              onMouseEnter={() => openDropdown("outputs")}
              onMouseLeave={scheduleCloseDropdown}
            >
              <button
                type="button"
                className={`nav-pill-link nav-dropdown-trigger ${
                  isOutputsActive ? "is-current-group" : ""
                }`}
                aria-expanded={openMenu === "outputs"}
                onClick={() =>
                  openMenu === "outputs"
                    ? closeDropdownNow()
                    : openDropdown("outputs")
                }
              >
                {isOutputsActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="nav-active-bg"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span
                  style={{
                    position: "relative",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  {t("Outputs", "Çıktılar")}
                  <ChevronDown
                    size={13}
                    style={{
                      transform:
                        openMenu === "outputs" ? "rotate(180deg)" : "none",
                      transition: "transform 0.18s ease",
                    }}
                  />
                </span>
              </button>

              <AnimatePresence>
                {openMenu === "outputs" && (
                  <div
                    className="mega-menu-shell mega-menu-shell-compact"
                    onMouseEnter={() => openDropdown("outputs")}
                    onMouseLeave={scheduleCloseDropdown}
                  >
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 4, scale: 0.985 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="mega-menu mega-menu-compact"
                    >
                      <div className="mega-items">
                        {OUTPUTS_MENU.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            className="mega-item"
                            onClick={closeDropdownNow}
                          >
                            <span className="mega-icon">{item.icon}</span>
                            <span>
                              <strong className="mega-title">
                                {item.href === "/highlights" && highlightsNav
                                  ? t(highlightsNav.en, highlightsNav.tr)
                                  : t(item.en, item.tr)}
                              </strong>
                              <span className="mega-desc">
                                {t(item.descEn, item.descTr)}
                              </span>
                            </span>
                          </Link>
                        ))}
                        {courseCategories.length > 0 && (
                          <div className="mega-subchips">
                            <span className="mega-subchips-label mono">
                              {t("MODULE CATEGORIES", "MODÜL KATEGORİLERİ")}
                            </span>
                            <div className="mega-subchips-row">
                              {courseCategories.map((cat) => (
                                <Link
                                  key={cat.category}
                                  href={`/courses?category=${encodeURIComponent(
                                    cat.category
                                  )}`}
                                  className="mega-subchip"
                                  onClick={closeDropdownNow}
                                >
                                  <span>{cat.category}</span>
                                  <span className="mono muted">({cat.count})</span>
                                </Link>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            <Link
              href="/people"
              className="nav-pill-link"
              aria-current={pathname.startsWith("/people") ? "page" : undefined}
            >
              {pathname.startsWith("/people") && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span style={{ position: "relative" }}>
                {t("People", "Ekip")}
              </span>
            </Link>

            <Link
              href="/training-consulting"
              className="nav-pill-link"
              aria-current={
                pathname.startsWith("/training-consulting") ? "page" : undefined
              }
            >
              {pathname.startsWith("/training-consulting") && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span style={{ position: "relative" }}>
                {t("Training & Consulting", "Eğitim & Danışmanlık")}
              </span>
            </Link>

            <Link
              href="/contact"
              className="nav-pill-link"
              aria-current={pathname.startsWith("/contact") ? "page" : undefined}
            >
              {pathname.startsWith("/contact") && (
                <motion.span
                  layoutId="nav-active-pill"
                  className="nav-active-bg"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                />
              )}
              <span style={{ position: "relative" }}>
                {t("Contact", "İletişim")}
              </span>
            </Link>
          </nav>

          <div className="header-controls">
            <button
              type="button"
              className="cmd-trigger"
              onClick={() => setCmdOpen(true)}
              aria-label={t("Quick search", "Hızlı arama")}
            >
              <Search size={13} />
              <span className="cmd-trigger-text">{t("Search", "Ara")}</span>
              <kbd className="cmd-kbd">⌘K</kbd>
            </button>

            <div className="seg-group header-desktop-ctrl" role="group" aria-label="Language switch">
              <button
                type="button"
                className="seg-btn"
                aria-pressed={lang === "en"}
                onClick={() => setLang("en")}
              >
                EN
              </button>
              <button
                type="button"
                className="seg-btn"
                aria-pressed={lang === "tr"}
                onClick={() => setLang("tr")}
              >
                TR
              </button>
            </div>

            <button
              type="button"
              className="icon-btn header-desktop-ctrl"
              onClick={toggleTheme}
              aria-label={
                theme === "dark"
                  ? t("Switch to light scientific mode", "Açık bilimsel temaya geç")
                  : t("Switch to dark scientific mode", "Koyu bilimsel temaya geç")
              }
              title={theme === "dark" ? "Light mode" : "Dark mode"}
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <Link
              href="/account"
              className="btn btn-sm header-desktop-ctrl header-account-desktop"
              style={{ whiteSpace: "nowrap" }}
              aria-current={pathname.startsWith("/account") ? "page" : undefined}
            >
              <User size={13} />
              <span>{memberName || t("Sign In", "Üye Girişi")}</span>
            </Link>

            <button
              type="button"
              className="icon-btn nav-toggle"
              aria-controls="mobile-nav"
              aria-expanded={mobileOpen}
              aria-label={
                mobileOpen
                  ? t("Close menu", "Menüyü kapat")
                  : t("Open menu", "Menüyü aç")
              }
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X size={17} aria-hidden="true" /> : <Menu size={17} aria-hidden="true" />}
              <span className="nav-toggle-label">{t("Menu", "Menü")}</span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              id="mobile-nav"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mobile-menu"
              aria-label="Mobile navigation"
            >
              <div className="mobile-menu-sections">
                {MOBILE_GROUPS.map((group) => (
                  <div key={group.id} className="mobile-menu-group">
                    <div className="mobile-menu-group-label mono">
                      {t(group.en, group.tr)}
                    </div>
                    <ul className="mobile-menu-list">
                      {group.links.map((item) => {
                        const isCurrent =
                          item.href === "/"
                            ? pathname === "/"
                            : pathname.startsWith(item.href);
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              aria-current={isCurrent ? "page" : undefined}
                              onClick={() => setMobileOpen(false)}
                            >
                              {item.href === "/highlights" && highlightsNav
                                ? t(highlightsNav.en, highlightsNav.tr)
                                : t(item.en, item.tr)}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="mobile-menu-controls">
                <div className="seg-group" role="group" aria-label={t("Language", "Dil")}>
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={lang === "en"}
                    onClick={() => setLang("en")}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    className="seg-btn"
                    aria-pressed={lang === "tr"}
                    onClick={() => setLang("tr")}
                  >
                    TR
                  </button>
                </div>

                <button
                  type="button"
                  className="icon-btn mobile-menu-ctrl-btn"
                  onClick={toggleTheme}
                  aria-label={t("Toggle color theme", "Tema değiştir")}
                >
                  {theme === "dark" ? (
                    <Sun size={14} aria-hidden="true" />
                  ) : (
                    <Moon size={14} aria-hidden="true" />
                  )}
                  <span>
                    {theme === "dark"
                      ? t("Light mode", "Açık tema")
                      : t("Dark mode", "Koyu tema")}
                  </span>
                </button>

                <button
                  type="button"
                  className="icon-btn mobile-menu-ctrl-btn"
                  onClick={() => {
                    setMobileOpen(false);
                    setCmdOpen(true);
                  }}
                >
                  <Search size={14} aria-hidden="true" />
                  <span>{t("Search", "Ara")}</span>
                </button>

                <Link
                  href="/account"
                  className="icon-btn mobile-menu-ctrl-btn"
                  onClick={() => setMobileOpen(false)}
                >
                  <User size={14} aria-hidden="true" />
                  <span>
                    {memberName
                      ? `${memberName} (${t("Profile", "Profilim")})`
                      : t("Sign In / Register", "Üye Girişi / Ol")}
                  </span>
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <CommandSearchModal open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
