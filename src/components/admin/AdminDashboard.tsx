"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { OrigemusLogo } from "@/components/OrigemusLogo";
import { AdminLogin } from "./AdminLogin";
import { CollectionManager } from "./CollectionManager";
import { CoursesManager } from "./CoursesManager";
import { HighlightsManager } from "./HighlightsManager";
import { PeopleManager } from "./PeopleManager";
import { SiteSettingsEditor } from "./SiteSettingsEditor";
import { InboxManager, MediaManager, SecurityManager } from "./MediaAndInbox";
import { AnalyticsDashboard } from "./AnalyticsDashboard";
import { UsersManager } from "./UsersManager";
import {
  hasTabPermission,
  type AdminTabId,
  type AdminUserProfile,
} from "@/lib/admin-permissions";
import type { FullSiteData } from "@/lib/types";

type TabId = AdminTabId;

interface Counts {
  programs: number;
  projects: number;
  models: number;
  publications: number;
  people: number;
  training: number;
  highlights: number;
  courses: number;
  messagesNew: number;
}

export function AdminDashboard({
  initialAuthenticated,
  initialUsername,
  initialUser,
  initialSiteData,
  initialCounts,
}: {
  initialAuthenticated: boolean;
  initialUsername: string;
  initialUser?: AdminUserProfile | null;
  initialSiteData: FullSiteData;
  initialCounts: Counts;
}) {
  const { lang, setLang, theme, toggleTheme, t } = useLang();
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [siteData, setSiteData] = useState<FullSiteData>(initialSiteData);
  const [counts, setCounts] = useState<Counts>(initialCounts);
  const currentUser: AdminUserProfile = initialUser || {
    id: 0,
    username: initialUsername,
    full_name: initialUsername,
    email: "",
    role: "super_admin",
    permissions: [],
    is_active: true,
  };
  const canAccess = (tabId: TabId) => hasTabPermission(currentUser, tabId);
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const order: TabId[] = [
      "overview",
      "analytics",
      "courses",
      "global",
      "home",
      "about",
      "pages_meta",
      "programs",
      "projects",
      "models",
      "publications",
      "people",
      "training",
      "highlights",
      "media",
      "inbox",
      "users",
      "security",
    ];
    return order.find((id) => hasTabPermission(currentUser, id)) || "overview";
  });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  if (!authenticated) {
    return (
      <AdminLogin
        onSuccess={() => {
          setAuthenticated(true);
          window.location.reload();
        }}
      />
    );
  }

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
  };

  const refreshSiteData = async () => {
    try {
      const res = await fetch("/api/site");
      if (res.ok) {
        const fresh = (await res.json()) as FullSiteData;
        setSiteData(fresh);
      }
    } catch {
      // ignore
    }
  };

  const allTabs: Array<{ id: TabId; en: string; tr: string; badge?: number }> = [
    { id: "overview", en: "Overview", tr: "Genel Bakış" },
    { id: "analytics", en: "Statistics", tr: "İstatistikler" },
    {
      id: "courses",
      en: "Courses & HTML Packages",
      tr: "Dersler & HTML Paketleri",
      badge: counts.courses,
    },
    { id: "global", en: "Global & Contact", tr: "Genel & İletişim" },
    { id: "home", en: "Home Page", tr: "Ana Sayfa" },
    { id: "about", en: "About Page", tr: "Hakkında Sayfası" },
    { id: "pages_meta", en: "Page Intros & Notes", tr: "Sayfa Başlıkları" },
    {
      id: "programs",
      en: "Research Programs",
      tr: "Araştırma Programları",
      badge: counts.programs,
    },
    {
      id: "projects",
      en: "Projects & Demos",
      tr: "Projeler & Demolar",
      badge: counts.projects,
    },
    {
      id: "models",
      en: "Model Library",
      tr: "Model Kütüphanesi",
      badge: counts.models,
    },
    {
      id: "publications",
      en: "Publications",
      tr: "Yayınlar",
      badge: counts.publications,
    },
    { id: "people", en: "People & Team", tr: "Ekip", badge: counts.people },
    {
      id: "training",
      en: "Training & Consulting",
      tr: "Eğitim & Danışmanlık",
      badge: counts.training,
    },
    {
      id: "highlights",
      en: "News & Highlights",
      tr: "Haberler & Gündem",
      badge: counts.highlights,
    },
    { id: "media", en: "Media Library", tr: "Medya Kütüphanesi" },
    {
      id: "inbox",
      en: "Contact Inquiries",
      tr: "Gelen Mesajlar",
      badge: counts.messagesNew || undefined,
    },
    { id: "users", en: "Users & Permissions", tr: "Kullanıcılar & Yetkiler" },
    { id: "security", en: "Security", tr: "Güvenlik" },
  ];

  const tabs = allTabs.filter((item) => hasTabPermission(currentUser, item.id));
  const activeTabObj = tabs.find((item) => item.id === activeTab) || tabs[0];

  const selectTab = (id: TabId) => {
    setActiveTab(id);
    setMobileNavOpen(false);
  };

  return (
    <div>
      <header className="site-header admin-site-header">
        <div className="header-inner">
          <div className="admin-header-brand">
            <OrigemusLogo size={28} />
            <span className="brand-name">ORIGEMUS</span>
            <span className="badge badge-accent admin-console-badge">
              ADMIN CONSOLE
            </span>
            <span className="muted mono admin-header-user">
              @{initialUsername || "admin"}
            </span>
          </div>

          <div className="header-controls">
            <div
              className="seg-group header-desktop-ctrl"
              role="group"
              aria-label="Language"
            >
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
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <Link
              href="/"
              target="_blank"
              className="btn btn-sm"
              aria-label={t("View Site", "Siteyi Gör")}
            >
              <span className="admin-btn-label">
                {t("View Site", "Siteyi Gör")}
              </span>
              <ExternalLink size={13} aria-hidden="true" />
            </Link>

            <button
              type="button"
              className="btn btn-sm btn-danger"
              onClick={handleLogout}
              aria-label={t("Sign Out", "Çıkış")}
            >
              <LogOut size={13} aria-hidden="true" />
              <span className="admin-btn-label">
                {t("Sign Out", "Çıkış")}
              </span>
            </button>
          </div>
        </div>

        <div className="admin-mobile-subbar">
          <div className="admin-mobile-subbar-inner">
            <div className="admin-mobile-current">
              <span className="admin-mobile-kicker">
                {t("SECTION", "BÖLÜM")}
              </span>
              <div className="admin-mobile-title-row">
                <strong className="admin-mobile-title">
                  {t(activeTabObj.en, activeTabObj.tr)}
                </strong>
                {activeTabObj.badge !== undefined && (
                  <span className="badge badge-accent">
                    {activeTabObj.badge}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-sm admin-sections-btn"
              aria-expanded={mobileNavOpen}
              aria-controls="admin-mobile-drawer"
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? (
                <X size={15} aria-hidden="true" />
              ) : (
                <Menu size={15} aria-hidden="true" />
              )}
              <span>{t("Sections", "Bölümler")}</span>
              {mobileNavOpen ? (
                <ChevronUp size={14} aria-hidden="true" />
              ) : (
                <ChevronDown size={14} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            id="admin-mobile-drawer"
            className="admin-mobile-drawer"
            aria-label={t("Admin sections", "Yönetim bölümleri")}
          >
            <div className="admin-mobile-drawer-inner">
              <div className="admin-mobile-drawer-grid">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`admin-tab-btn ${
                      activeTab === tab.id ? "is-active" : ""
                    }`}
                    onClick={() => selectTab(tab.id)}
                  >
                    <span>{t(tab.en, tab.tr)}</span>
                    {tab.badge !== undefined && (
                      <span className="badge">{tab.badge}</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="admin-mobile-drawer-foot">
                <span className="muted mono" style={{ fontSize: "11.5px" }}>
                  @{initialUsername || "admin"}
                </span>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <div className="seg-group" role="group" aria-label="Language">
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
                    className="icon-btn"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                  >
                    {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                  </button>
                </div>
              </div>
            </div>
          </nav>
        )}
      </header>

      {mobileNavOpen && (
        <div
          className="admin-mobile-backdrop"
          aria-hidden="true"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      <div className="container admin-layout">
        <aside className="admin-sidebar" aria-label="Admin sections">
          <div
            style={{
              padding: "8px 10px 10px",
              marginBottom: "4px",
              borderBottom: "1px solid var(--border-subtle)",
            }}
          >
            <div style={{ fontSize: "13px", fontWeight: 700 }}>
              {currentUser.full_name || currentUser.username}
            </div>
            <div className="mono muted" style={{ fontSize: "11px" }}>
              {currentUser.role === "super_admin"
                ? t("Super Admin", "Süper Admin")
                : t("Scoped Editor", "Yetkili Kullanıcı")}
            </div>
          </div>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`admin-tab-btn ${
                activeTab === tab.id ? "is-active" : ""
              }`}
              onClick={() => selectTab(tab.id)}
            >
              <span>{t(tab.en, tab.tr)}</span>
              {tab.badge !== undefined && (
                <span className="badge">{tab.badge}</span>
              )}
            </button>
          ))}
        </aside>

        <main className="admin-panel">
          {activeTab === "overview" && (
            <div>
              <span className="sci-code">
                {t("CONTENT OVERVIEW", "İÇERİK ÖZETİ")}
              </span>
              <h1 className="section-title mt-1">
                {t(
                  "Origemus Content Management",
                  "Origemus İçerik Yönetimi"
                )}
              </h1>
              <p className="body-text mt-1">
                {t(
                  "All site text, pages, research lists, and uploaded files are updated live as soon as you save.",
                  "Tüm site metinleri, sayfalar, araştırma listeleri ve yüklenen dosyalar kaydettiğiniz anda sitede canlı olarak güncellenir."
                )}
              </p>

              <div className="grid-4 mt-3">
                <div className="metric-card">
                  <div className="metric-val">{counts.programs}</div>
                  <div className="metric-label">
                    {t("Research Programs", "Araştırma Programı")}
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-val">{counts.projects}</div>
                  <div className="metric-label">
                    {t("Projects & Demos", "Proje & Demo")}
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-val">{counts.publications}</div>
                  <div className="metric-label">
                    {t("Publications", "Yayın")}
                  </div>
                </div>
                {canAccess("inbox") ? (
                  <button
                    type="button"
                    className="metric-card"
                    style={{
                      textAlign: "start",
                      cursor: "pointer",
                      borderColor:
                        counts.messagesNew > 0 ? "var(--accent)" : undefined,
                    }}
                    onClick={() => setActiveTab("inbox")}
                  >
                    <div className="metric-val">{counts.messagesNew}</div>
                    <div className="metric-label">
                      {t(
                        "New Contact Inquiries →",
                        "Yeni İletişim Mesajı →"
                      )}
                    </div>
                  </button>
                ) : (
                  <div className="metric-card">
                    <div className="metric-val">{counts.courses}</div>
                    <div className="metric-label">
                      {t("Course Modules", "Ders Paketi")}
                    </div>
                  </div>
                )}
              </div>

              {(canAccess("analytics") || canAccess("inbox") || canAccess("global")) && (
                <div className="callout-note mt-3" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                  <div>
                    <strong>{t("Notifications:", "Bildirimler:")}</strong>{" "}
                    <span className="mono">
                      {siteData.global.notification_email ||
                        siteData.global.contact_email}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {canAccess("analytics") && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => setActiveTab("analytics")}
                      >
                        {t("Open Statistics", "İstatistikleri Aç")}
                      </button>
                    )}
                    {canAccess("inbox") && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setActiveTab("inbox")}
                      >
                        {t("Open Contact Inbox", "Gelen Mesajları Aç")}
                      </button>
                    )}
                    {canAccess("global") && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => setActiveTab("global")}
                      >
                        {t("Notification Settings", "Bildirim Ayarı")}
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div className="callout-note mt-3">
                <div style={{ marginBottom: "6px" }}>
                  <strong>
                    {t("Footer 'Last updated' date:", "Alt bilgi 'Son güncelleme' tarihi:")}
                  </strong>{" "}
                  <span className="badge badge-accent">{siteData.last_updated}</span>
                </div>
                <strong>{t("Automatic updates:", "Otomatik güncelleme:")}</strong>{" "}
                {t(
                  "Every edit, new record, deletion, or uploaded file automatically updates the site footer's 'Last updated' date. Posts added under 'News & Highlights' immediately update the Highlights page, the homepage news box, and the top announcement strip.",
                  "Yönetim panelinde yaptığınız her kayıt, düzenleme, silme veya dosya yükleme işlemi sitenin en altındaki 'Son güncelleme' tarihini otomatik olarak yeniler. 'Haberler & Gündem' sekmesine eklediğiniz içerikler ise anında Gündem sayfasını, ana sayfadaki haber kutusunu ve üst duyuru bandını günceller."
                )}
              </div>
            </div>
          )}

          {activeTab === "analytics" && <AnalyticsDashboard />}

          {activeTab === "courses" && (
            <CoursesManager
              onMutate={refreshSiteData}
              onCountChange={(n) =>
                setCounts((prev) => ({ ...prev, courses: n }))
              }
            />
          )}

          {(activeTab === "global" ||
            activeTab === "home" ||
            activeTab === "about" ||
            activeTab === "pages_meta") && (
            <SiteSettingsEditor
              key={activeTab}
              section={activeTab}
              siteData={siteData}
              counts={counts}
              onSaved={(next) => setSiteData(next)}
            />
          )}

          {(activeTab === "programs" ||
            activeTab === "projects" ||
            activeTab === "models" ||
            activeTab === "publications" ||
            activeTab === "training") && (
            <CollectionManager
              key={activeTab}
              collection={activeTab}
              onMutate={refreshSiteData}
              onCountChange={(n) =>
                setCounts((prev) => ({ ...prev, [activeTab]: n }))
              }
            />
          )}

          {activeTab === "people" && (
            <PeopleManager
              siteData={siteData}
              onSiteSaved={(next) => setSiteData(next)}
              onMutate={refreshSiteData}
              onCountChange={(n) =>
                setCounts((prev) => ({ ...prev, people: n }))
              }
            />
          )}

          {activeTab === "highlights" && (
            <HighlightsManager
              siteData={siteData}
              onSiteSaved={(next) => setSiteData(next)}
              onMutate={refreshSiteData}
              onCountChange={(n) =>
                setCounts((prev) => ({ ...prev, highlights: n }))
              }
            />
          )}

          {activeTab === "media" && <MediaManager onMutate={refreshSiteData} />}

          {activeTab === "inbox" && (
            <InboxManager
              notificationEmail={
                siteData.global.notification_email ||
                siteData.global.contact_email
              }
              onOpenNotificationSettings={() => setActiveTab("global")}
              onCountChange={(n) =>
                setCounts((prev) => ({ ...prev, messagesNew: n }))
              }
            />
          )}

          {activeTab === "users" && currentUser.role === "super_admin" && (
            <UsersManager currentUsername={currentUser.username} />
          )}

          {activeTab === "security" && canAccess("security") && (
            <SecurityManager />
          )}
        </main>
      </div>
    </div>
  );
}
