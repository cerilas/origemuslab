"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Newspaper, Plus, Save, Settings2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useLang } from "@/components/LanguageProvider";
import { CollectionManager } from "./CollectionManager";
import type {
  FullSiteData,
  HighlightCategoryDef,
  HighlightSectionDef,
  HighlightsConfig,
  PageMetaBlock,
} from "@/lib/types";

function slugifyKey(raw: string, fallback: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || fallback;
}

export function HighlightsManager({
  siteData,
  onSiteSaved,
  onMutate,
  onCountChange,
}: {
  siteData: FullSiteData;
  onSiteSaved: (next: FullSiteData) => void;
  onMutate?: () => void;
  onCountChange?: (count: number) => void;
}) {
  const { lang, t } = useLang();
  const [view, setView] = useState<"posts" | "settings">("posts");
  const [metaVal, setMetaVal] = useState<PageMetaBlock>(
    siteData.pages_meta.highlights
  );
  const [cfgVal, setCfgVal] = useState<HighlightsConfig>(
    siteData.highlights_config
  );
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const dynamicOptions = useMemo(() => {
    const sections = (cfgVal.sections || []).map((s) => ({
      value: s.slug,
      label:
        lang === "tr"
          ? `${s.title_tr || s.title_en} (${s.slug})`
          : `${s.title_en || s.title_tr} (${s.slug})`,
    }));
    const categories = (cfgVal.categories || []).map((c) => ({
      value: c.slug,
      label:
        lang === "tr"
          ? `${c.label_tr || c.label_en} (${c.slug})`
          : `${c.label_en || c.label_tr} (${c.slug})`,
    }));
    return {
      section_slug: sections,
      category: categories,
    };
  }, [cfgVal.sections, cfgVal.categories, lang]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const cleanedSections: HighlightSectionDef[] = cfgVal.sections
        .map((s, idx) => ({
          ...s,
          slug: slugifyKey(s.slug || s.title_en || s.title_tr, `section-${idx + 1}`),
        }))
        .filter((s) => s.title_en.trim() || s.title_tr.trim());

      const cleanedCategories: HighlightCategoryDef[] = cfgVal.categories
        .map((c, idx) => ({
          ...c,
          slug: slugifyKey(c.slug || c.label_en || c.label_tr, `cat-${idx + 1}`),
        }))
        .filter((c) => c.label_en.trim() || c.label_tr.trim());

      const nextCfg: HighlightsConfig = {
        ...cfgVal,
        home_items_limit: Math.max(1, Math.min(8, Number(cfgVal.home_items_limit) || 3)),
        sections: cleanedSections.length > 0 ? cleanedSections : cfgVal.sections,
        categories:
          cleanedCategories.length > 0 ? cleanedCategories : cfgVal.categories,
      };

      const nextPagesMeta = {
        ...siteData.pages_meta,
        highlights: metaVal,
      };

      const res1 = await fetch("/api/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "pages_meta", value: nextPagesMeta }),
      });

      const res2 = await fetch("/api/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "highlights_config", value: nextCfg }),
      });

      if (res1.ok && res2.ok) {
        const updated = (await res2.json()) as FullSiteData;
        setCfgVal(updated.highlights_config);
        setMetaVal(updated.pages_meta.highlights);
        onSiteSaved(updated);
        setStatus(
          t(
            "News & Highlights page settings saved and published live.",
            "Haberler & Gündem sayfa ayarları kaydedildi ve canlıda güncellendi."
          )
        );
      } else {
        setStatus(
          t(
            "Could not save settings. Please check your session.",
            "Ayarlar kaydedilemedi. Lütfen oturumunuzu kontrol edin."
          )
        );
      }
    } catch {
      setStatus(t("Network error while saving.", "Kaydetme sırasında ağ hatası."));
    } finally {
      setSaving(false);
    }
  };

  const activeBannerItem = siteData.latest_highlight;

  return (
    <div style={{ display: "grid", gap: "16px" }}>
      {/* Sub-navigation bar */}
      <div
        className="sci-card"
        style={{
          padding: "14px 16px",
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <div className="seg-group" role="group" aria-label={t("Highlights mode", "Gündem yönetim modu")}>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={view === "posts"}
            onClick={() => setView("posts")}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 12px", fontSize: "12.5px" }}
          >
            <Newspaper size={14} aria-hidden="true" />
            <span>{t("News & Highlight Posts", "Haber & Gündem Kayıtları")}</span>
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={view === "settings"}
            onClick={() => setView("settings")}
            style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "7px 12px", fontSize: "12.5px" }}
          >
            <Settings2 size={14} aria-hidden="true" />
            <span>
              {t(
                "Page, Banner & Categories",
                "Sayfa, Üst Bant & Kategori Ayarları"
              )}
            </span>
          </button>
        </div>

        <Link href="/highlights" target="_blank" className="btn btn-sm">
          <span>{t("Preview Page", "Sayfayı Gör")}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </Link>
      </div>

      {/* Live Top Banner Indicator */}
      {view === "posts" && (
        <div
          className="callout-note"
          style={{
            margin: 0,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <strong>
              {cfgVal.banner_enabled
                ? t("Top Announcement Banner (Active):", "Üst Duyuru Bandı (Aktif):")
                : t("Top Announcement Banner (Hidden):", "Üst Duyuru Bandı (Gizli):")}
            </strong>{" "}
            {activeBannerItem ? (
              <span>
                {t(activeBannerItem.title_en, activeBannerItem.title_tr)}
                {activeBannerItem.date_iso ? ` (${activeBannerItem.date_iso})` : ""}
              </span>
            ) : (
              <span className="muted">
                {t("No published post yet", "Henüz yayında kayıt yok")}
              </span>
            )}
            <div className="muted" style={{ fontSize: "12px", marginTop: "2px" }}>
              {t(
                "Tip: Newest posts appear first automatically. Check 'Featured / Pin to Top' on any post to pin it to the top announcement strip and news list.",
                "İpucu: Eklediğiniz yeni haberler tarihe göre otomatik en üstte görünür. Herhangi bir kayıtta 'Öne Çıkar' kutusunu işaretleyerek üst duyuru bandına sabitleyebilirsiniz."
              )}
            </div>
          </div>
        </div>
      )}

      {view === "posts" ? (
        <CollectionManager
          collection="highlights"
          fieldOptionsOverride={dynamicOptions}
          defaultOverrides={{
            section_slug: cfgVal.sections[0]?.slug || "news",
            category: cfgVal.categories[0]?.slug || "news",
          }}
          onMutate={onMutate}
          onCountChange={onCountChange}
        />
      ) : (
        <form onSubmit={handleSaveSettings} style={{ display: "grid", gap: "18px" }}>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-title">
                {t(
                  "News & Highlights Page Configuration",
                  "Haberler & Gündem Sayfa Yapılandırması"
                )}
              </h2>
              <p className="muted" style={{ fontSize: "13px", marginTop: "4px" }}>
                {t(
                  "Customize page titles, menu name, top announcement strip, homepage news box, sections, and categories.",
                  "Sayfa başlığını (menüdeki adını da değiştirir), üst duyuru bandını, ana sayfa haber vitrinini, bölümleri ve kategorileri buradan düzenleyin."
                )}
              </p>
            </div>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
              <Save size={14} aria-hidden="true" />
              <span>
                {saving
                  ? t("Saving...", "Kaydediliyor...")
                  : t("Save Settings", "Ayarları Kaydet")}
              </span>
            </button>
          </div>

          {status && <div className="callout-note">{status}</div>}

          {/* 1) Page Header & Menu Title */}
          <div className="sci-card">
            <span className="sci-code">
              {t("1 · PAGE HEADER & MENU NAME", "1 · SAYFA BAŞLIĞI & MENÜ ADI")}
            </span>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Page & Menu Title (EN)", "Sayfa & Menü Başlığı (EN)")}
                </label>
                <input
                  className="input"
                  value={metaVal.title_en}
                  placeholder="News & Highlights"
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, title_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Page & Menu Title (TR)", "Sayfa & Menü Başlığı (TR)")}
                </label>
                <input
                  className="input"
                  value={metaVal.title_tr}
                  placeholder="Haberler & Gündem"
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, title_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Top Badge / Kicker (EN)", "Üst Rozet Yazısı (EN)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.kicker_en}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, kicker_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Top Badge / Kicker (TR)", "Üst Rozet Yazısı (TR)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.kicker_tr}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, kicker_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Page Intro (EN)", "Giriş Açıklaması (EN)")}
                </label>
                <textarea
                  className="textarea"
                  value={metaVal.intro_en}
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, intro_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Page Intro (TR)", "Giriş Açıklaması (TR)")}
                </label>
                <textarea
                  className="textarea"
                  value={metaVal.intro_tr}
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, intro_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Info Box Note (EN, leave empty to hide)", "Alt Bilgi Notu (EN, gizlemek için boş bırakın)")}
                </label>
                <textarea
                  className="textarea"
                  value={metaVal.subintro_en || ""}
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, subintro_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Info Box Note (TR, leave empty to hide)", "Alt Bilgi Notu (TR, gizlemek için boş bırakın)")}
                </label>
                <textarea
                  className="textarea"
                  value={metaVal.subintro_tr || ""}
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, subintro_tr: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* 2) Homepage Top Strip & News Bento Box */}
          <div className="sci-card">
            <span className="sci-code">
              {t(
                "2 · HOMEPAGE BANNER & NEWS SHOWCASE",
                "2 · ANA SAYFA ÜST DUYURU BANDI & HABER KUTUSU"
              )}
            </span>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                fontWeight: 700,
              }}
            >
              <input
                type="checkbox"
                checked={cfgVal.banner_enabled}
                onChange={(e) =>
                  setCfgVal({ ...cfgVal, banner_enabled: e.target.checked })
                }
              />
              <span>
                {t(
                  "Show top announcement strip on homepage",
                  "Ana sayfanın en üstündeki duyuru şeridini göster"
                )}
              </span>
            </label>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Banner Badge Label (EN)", "Bant Rozet Yazısı (EN)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.banner_label_en}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, banner_label_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Banner Badge Label (TR)", "Bant Rozet Yazısı (TR)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.banner_label_tr}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, banner_label_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Banner Button Text (EN)", "Bant Buton Yazısı (EN)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.banner_cta_en}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, banner_cta_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Banner Button Text (TR)", "Bant Buton Yazısı (TR)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.banner_cta_tr}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, banner_cta_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Homepage News Box Heading (EN)", "Ana Sayfa Haber Kutusu Başlığı (EN)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.home_box_title_en}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, home_box_title_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Homepage News Box Heading (TR)", "Ana Sayfa Haber Kutusu Başlığı (TR)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.home_box_title_tr}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, home_box_title_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Homepage 'See All' Link (EN)", "Ana Sayfa 'Tümünü Gör' Yazısı (EN)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.home_box_link_en}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, home_box_link_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Homepage 'See All' Link (TR)", "Ana Sayfa 'Tümünü Gör' Yazısı (TR)")}
                </label>
                <input
                  className="input"
                  value={cfgVal.home_box_link_tr}
                  onChange={(e) =>
                    setCfgVal({ ...cfgVal, home_box_link_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="field-group" style={{ maxWidth: "240px" }}>
              <label className="field-label">
                {t("Posts Shown on Homepage (1–8)", "Ana Sayfada Gösterilecek Haber Sayısı (1–8)")}
              </label>
              <input
                type="number"
                min={1}
                max={8}
                className="input"
                value={cfgVal.home_items_limit}
                onChange={(e) =>
                  setCfgVal({
                    ...cfgVal,
                    home_items_limit: Number(e.target.value) || 3,
                  })
                }
              />
            </div>
          </div>

          {/* 3) Sections */}
          <div className="sci-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <div>
                <span className="sci-code">
                  {t("3 · PAGE SECTIONS (GROUPS)", "3 · SAYFA BÖLÜMLERİ (GRUPLAR)")}
                </span>
                <p className="muted" style={{ fontSize: "12.5px", margin: "2px 0 0" }}>
                  {t(
                    "Sections group your posts on the page in this exact order. Empty sections are hidden automatically.",
                    "Kayıtlar sayfada bu sırayla bölümlere ayrılır. İçinde kayıt olmayan bölümler sayfada otomatik gizlenir."
                  )}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  setCfgVal({
                    ...cfgVal,
                    sections: [
                      ...cfgVal.sections,
                      {
                        slug: `section-${cfgVal.sections.length + 1}`,
                        title_en: "",
                        title_tr: "",
                        meta_en: "",
                        meta_tr: "",
                      },
                    ],
                  })
                }
              >
                <Plus size={13} aria-hidden="true" />
                <span>{t("Add Section", "Bölüm Ekle")}</span>
              </button>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {cfgVal.sections.map((sec, idx) => (
                <div
                  key={idx}
                  className="admin-repeater-row admin-repeater-badges"
                >
                  <input
                    className="input mono"
                    placeholder="Kod (örn. news)"
                    value={sec.slug}
                    onChange={(e) => {
                      const next = [...cfgVal.sections];
                      next[idx] = { ...sec, slug: e.target.value };
                      setCfgVal({ ...cfgVal, sections: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Başlık EN (News)"
                    value={sec.title_en}
                    onChange={(e) => {
                      const next = [...cfgVal.sections];
                      next[idx] = { ...sec, title_en: e.target.value };
                      setCfgVal({ ...cfgVal, sections: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Başlık TR (Haberler)"
                    value={sec.title_tr}
                    onChange={(e) => {
                      const next = [...cfgVal.sections];
                      next[idx] = { ...sec, title_tr: e.target.value };
                      setCfgVal({ ...cfgVal, sections: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Alt Etiket TR / EN"
                    value={lang === "tr" ? sec.meta_tr : sec.meta_en}
                    onChange={(e) => {
                      const next = [...cfgVal.sections];
                      next[idx] =
                        lang === "tr"
                          ? {
                              ...sec,
                              meta_tr: e.target.value,
                              meta_en: sec.meta_en || e.target.value,
                            }
                          : {
                              ...sec,
                              meta_en: e.target.value,
                              meta_tr: sec.meta_tr || e.target.value,
                            };
                      setCfgVal({ ...cfgVal, sections: next });
                    }}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={t("Remove section", "Bölümü kaldır")}
                    onClick={() =>
                      setCfgVal({
                        ...cfgVal,
                        sections: cfgVal.sections.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 4) Categories */}
          <div className="sci-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <div>
                <span className="sci-code">
                  {t("4 · POST CATEGORIES & FILTER TAGS", "4 · HABER KATEGORİLERİ & FİLTRE ETİKETLERİ")}
                </span>
                <p className="muted" style={{ fontSize: "12.5px", margin: "2px 0 0" }}>
                  {t(
                    "Categories appear on card badges and in the page filter bar.",
                    "Kategoriler kartların sol üst rozetinde ve sayfadaki kategori filtresinde yer alır."
                  )}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() =>
                  setCfgVal({
                    ...cfgVal,
                    categories: [
                      ...cfgVal.categories,
                      {
                        slug: `cat-${cfgVal.categories.length + 1}`,
                        label_en: "",
                        label_tr: "",
                      },
                    ],
                  })
                }
              >
                <Plus size={13} aria-hidden="true" />
                <span>{t("Add Category", "Kategori Ekle")}</span>
              </button>
            </div>

            <div style={{ display: "grid", gap: "10px" }}>
              {cfgVal.categories.map((cat, idx) => (
                <div
                  key={idx}
                  className="admin-repeater-row"
                  style={{
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(140px, 1fr)) auto",
                  }}
                >
                  <input
                    className="input mono"
                    placeholder="Kod (örn. news)"
                    value={cat.slug}
                    onChange={(e) => {
                      const next = [...cfgVal.categories];
                      next[idx] = { ...cat, slug: e.target.value };
                      setCfgVal({ ...cfgVal, categories: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Etiket EN (News)"
                    value={cat.label_en}
                    onChange={(e) => {
                      const next = [...cfgVal.categories];
                      next[idx] = { ...cat, label_en: e.target.value };
                      setCfgVal({ ...cfgVal, categories: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Etiket TR (Haber)"
                    value={cat.label_tr}
                    onChange={(e) => {
                      const next = [...cfgVal.categories];
                      next[idx] = { ...cat, label_tr: e.target.value };
                      setCfgVal({ ...cfgVal, categories: next });
                    }}
                  />
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={t("Remove category", "Kategoriyi kaldır")}
                    onClick={() =>
                      setCfgVal({
                        ...cfgVal,
                        categories: cfgVal.categories.filter(
                          (_, i) => i !== idx
                        ),
                      })
                    }
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} aria-hidden="true" />
              <span>
                {saving
                  ? t("Saving...", "Kaydediliyor...")
                  : t("Save All News & Highlights Settings", "Tüm Haber & Gündem Ayarlarını Kaydet")}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
