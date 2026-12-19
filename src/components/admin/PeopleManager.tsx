"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Plus,
  Save,
  Settings2,
  Trash2,
  Users,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { CollectionManager } from "./CollectionManager";
import type {
  FullSiteData,
  PageMetaBlock,
  PeopleConfig,
  PeopleGroupDef,
} from "@/lib/types";

function slugifyGroupKey(raw: string, fallback: string): string {
  const cleaned = (raw || "")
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

export function PeopleManager({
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
  const [view, setView] = useState<"members" | "groups">("members");
  const [metaVal, setMetaVal] = useState<PageMetaBlock>(
    siteData.pages_meta.people
  );
  const [cfgVal, setCfgVal] = useState<PeopleConfig>(siteData.people_config);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");

  const groupOptions = useMemo(() => {
    const groups = cfgVal.groups || [];
    return {
      group_slug: groups.map((g) => ({
        value: g.slug,
        label:
          lang === "tr"
            ? `${g.title_tr || g.title_en} (${g.slug})`
            : `${g.title_en || g.title_tr} (${g.slug})`,
      })),
    };
  }, [cfgVal.groups, lang]);

  const moveGroup = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= cfgVal.groups.length) return;
    const next = [...cfgVal.groups];
    const [picked] = next.splice(index, 1);
    next.splice(target, 0, picked);
    setCfgVal({ ...cfgVal, groups: next });
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const cleanedGroups: PeopleGroupDef[] = cfgVal.groups
        .map((g, idx) => ({
          ...g,
          slug: slugifyGroupKey(
            g.slug || g.title_en || g.title_tr,
            `group-${idx + 1}`
          ),
          layout: g.layout || "grid-3",
        }))
        .filter((g) => g.title_en.trim() || g.title_tr.trim());

      const nextCfg: PeopleConfig = {
        ...cfgVal,
        groups: cleanedGroups.length > 0 ? cleanedGroups : cfgVal.groups,
      };

      const nextPagesMeta = {
        ...siteData.pages_meta,
        people: metaVal,
      };

      const res1 = await fetch("/api/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "pages_meta", value: nextPagesMeta }),
      });

      const res2 = await fetch("/api/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "people_config", value: nextCfg }),
      });

      if (res1.ok && res2.ok) {
        const updated = (await res2.json()) as FullSiteData;
        setCfgVal(updated.people_config);
        setMetaVal(updated.pages_meta.people);
        onSiteSaved(updated);
        setStatus(
          t(
            "Team classifications and page settings saved.",
            "Ekip sınıflandırmaları ve sayfa ayarları kaydedildi."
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
      setStatus(
        t("Network error while saving.", "Kaydetme sırasında ağ hatası.")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: "16px" }}>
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
        <div
          className="seg-group"
          role="group"
          aria-label={t("Team management mode", "Ekip yönetim modu")}
        >
          <button
            type="button"
            className="seg-btn"
            aria-pressed={view === "members"}
            onClick={() => setView("members")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 12px",
              fontSize: "12.5px",
            }}
          >
            <Users size={14} aria-hidden="true" />
            <span>
              {t("Team Members & Authors", "Ekip Üyeleri & Yazarlar")}
            </span>
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={view === "groups"}
            onClick={() => setView("groups")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 12px",
              fontSize: "12.5px",
            }}
          >
            <Settings2 size={14} aria-hidden="true" />
            <span>
              {t(
                "Classifications & Page Settings",
                "Sınıflandırmalar & Sayfa Ayarları"
              )}
            </span>
          </button>
        </div>

        <Link href="/people" target="_blank" className="btn btn-sm">
          <span>{t("Preview Page", "Sayfayı Gör")}</span>
          <ExternalLink size={13} aria-hidden="true" />
        </Link>
      </div>

      {view === "members" && (
        <div className="callout-note" style={{ margin: 0 }}>
          <strong>{t("Author Links & Classifications:", "Yazar Yayınları & Sınıflandırma:")}</strong>{" "}
          {t(
            "Each person's 'Publications' button automatically links to their filtered publications. To add new classifications (e.g. Undergraduate Students, Doctoral Researchers, Visiting Scholars), switch to 'Classifications & Page Settings' above.",
            "Her ekip üyesinin kartındaki 'Yayınlar' butonu otomatik olarak sadece o yazarın yayınlarına gider. Yeni ekip grupları eklemek veya mevcut grupları (Öğrenciler, Doktora, Akademik Ekip, Mezunlar vb.) düzenlemek için yukarıdan 'Sınıflandırmalar & Sayfa Ayarları' sekmesine geçin."
          )}
        </div>
      )}

      {view === "members" ? (
        <CollectionManager
          collection="people"
          fieldOptionsOverride={groupOptions}
          defaultOverrides={{
            group_slug: cfgVal.groups[2]?.slug || cfgVal.groups[0]?.slug || "collaborators",
          }}
          onMutate={onMutate}
          onCountChange={onCountChange}
        />
      ) : (
        <form
          onSubmit={handleSaveConfig}
          style={{ display: "grid", gap: "18px" }}
        >
          <div className="section-header" style={{ marginBottom: 0 }}>
            <div>
              <h2 className="section-title">
                {t(
                  "People Classifications & Page Settings",
                  "Ekip Sınıflandırmaları & Sayfa Ayarları"
                )}
              </h2>
              <p
                className="muted"
                style={{ fontSize: "13px", marginTop: "4px" }}
              >
                {t(
                  "Add custom classifications (Students, PhD, Faculty, Alumni, Advisors, etc.) and arrange their display order. Empty classifications are hidden on the site automatically until a person is assigned.",
                  "Özel ekip sınıflandırmaları (Öğrenciler, Doktora, Lisans, Akademik Ekip, Mezunlar, Danışmanlar vb.) ekleyin ve sıralayın. İçinde henüz üye bulunmayan gruplar ön sitede otomatik gizlenir."
                )}
              </p>
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={saving}
            >
              <Save size={14} aria-hidden="true" />
              <span>
                {saving
                  ? t("Saving...", "Kaydediliyor...")
                  : t("Save Settings", "Ayarları Kaydet")}
              </span>
            </button>
          </div>

          {status && <div className="callout-note">{status}</div>}

          {/* Classifications List */}
          <div className="sci-card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
              }}
            >
              <div>
                <span className="sci-code">
                  {t(
                    "1 · TEAM CLASSIFICATIONS (GROUPS)",
                    "1 · EKİP SINIFLANDIRMALARI (GRUPLAR)"
                  )}
                </span>
                <p
                  className="muted"
                  style={{ fontSize: "12.5px", margin: "2px 0 0" }}
                >
                  {t(
                    `${cfgVal.groups.length} classifications available when adding/editing people.`,
                    `Üye eklerken/düzenlerken seçilebilecek ${cfgVal.groups.length} sınıflandırma tanımlı.`
                  )}
                </p>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() =>
                  setCfgVal({
                    ...cfgVal,
                    groups: [
                      ...cfgVal.groups,
                      {
                        slug: `group-${cfgVal.groups.length + 1}`,
                        title_en: "",
                        title_tr: "",
                        meta_en: "RESEARCH TEAM",
                        meta_tr: "ARAŞTIRMA EKİBİ",
                        description_en: "",
                        description_tr: "",
                        layout: "grid-3",
                      },
                    ],
                  })
                }
              >
                <Plus size={13} aria-hidden="true" />
                <span>
                  {t("Add Custom Classification", "Özel Sınıflandırma Ekle")}
                </span>
              </button>
            </div>

            <div style={{ display: "grid", gap: "12px", marginTop: "6px" }}>
              {cfgVal.groups.map((grp, idx) => (
                <div
                  key={idx}
                  className="sci-card"
                  style={{ background: "var(--bg-base)", padding: "14px" }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <span className="badge badge-accent mono">
                      #{idx + 1} · {grp.slug || "new"}
                    </span>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={idx === 0}
                        onClick={() => moveGroup(idx, -1)}
                        aria-label={t("Move up", "Yukarı taşı")}
                      >
                        <ArrowUp size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        disabled={idx === cfgVal.groups.length - 1}
                        onClick={() => moveGroup(idx, 1)}
                        aria-label={t("Move down", "Aşağı taşı")}
                      >
                        <ArrowDown size={13} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() =>
                          setCfgVal({
                            ...cfgVal,
                            groups: cfgVal.groups.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={t(
                          "Delete classification",
                          "Sınıflandırmayı sil"
                        )}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="field-group">
                      <label className="field-label">
                        {t("Group Code (slug)", "Grup Kodu (örn. students)")}
                      </label>
                      <input
                        className="input mono"
                        value={grp.slug}
                        placeholder="students"
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = { ...grp, slug: e.target.value };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>

                    <div className="field-group">
                      <label className="field-label">
                        {t("Card Grid Style", "Kart Görünüm Düzeni")}
                      </label>
                      <select
                        className="select"
                        value={grp.layout}
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = {
                            ...grp,
                            layout: e.target.value as
                              | "featured"
                              | "grid-2"
                              | "grid-3",
                          };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      >
                        <option value="featured">
                          {t(
                            "Featured Full-Width Card (1 column)",
                            "Geniş Lider Kartı (Tek sütun)"
                          )}
                        </option>
                        <option value="grid-2">
                          {t(
                            "Detailed 2-Column Cards",
                            "Detaylı 2 Sütunlu Kartlar"
                          )}
                        </option>
                        <option value="grid-3">
                          {t(
                            "Compact 3-Column Cards",
                            "Kompakt 3 Sütunlu Kartlar"
                          )}
                        </option>
                      </select>
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="field-group">
                      <label className="field-label">
                        {t("Heading (EN)", "Sınıflandırma Başlığı (EN)")}
                      </label>
                      <input
                        className="input"
                        value={grp.title_en}
                        placeholder="Student Researchers"
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = { ...grp, title_en: e.target.value };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>
                    <div className="field-group">
                      <label className="field-label">
                        {t("Heading (TR)", "Sınıflandırma Başlığı (TR)")}
                      </label>
                      <input
                        className="input"
                        value={grp.title_tr}
                        placeholder="Öğrenci Araştırmacılar"
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = { ...grp, title_tr: e.target.value };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="field-group">
                      <label className="field-label">
                        {t("Right Label (EN)", "Üst Sağ Etiket (EN)")}
                      </label>
                      <input
                        className="input mono"
                        value={grp.meta_en}
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = { ...grp, meta_en: e.target.value };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>
                    <div className="field-group">
                      <label className="field-label">
                        {t("Right Label (TR)", "Üst Sağ Etiket (TR)")}
                      </label>
                      <input
                        className="input mono"
                        value={grp.meta_tr}
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = { ...grp, meta_tr: e.target.value };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid-2">
                    <div className="field-group">
                      <label className="field-label">
                        {t(
                          "Optional Section Note (EN)",
                          "Bölüm Açıklaması (EN, opsiyonel)"
                        )}
                      </label>
                      <input
                        className="input"
                        value={grp.description_en || ""}
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = {
                            ...grp,
                            description_en: e.target.value,
                          };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>
                    <div className="field-group">
                      <label className="field-label">
                        {t(
                          "Optional Section Note (TR)",
                          "Bölüm Açıklaması (TR, opsiyonel)"
                        )}
                      </label>
                      <input
                        className="input"
                        value={grp.description_tr || ""}
                        onChange={(e) => {
                          const next = [...cfgVal.groups];
                          next[idx] = {
                            ...grp,
                            description_tr: e.target.value,
                          };
                          setCfgVal({ ...cfgVal, groups: next });
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Page Header & Intro */}
          <div className="sci-card">
            <span className="sci-code">
              {t("2 · PEOPLE PAGE HEADER", "2 · EKİP SAYFASI BAŞLIK & GİRİŞİ")}
            </span>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Page Title (EN)", "Sayfa Başlığı (EN)")}
                </label>
                <input
                  className="input"
                  value={metaVal.title_en}
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, title_en: e.target.value })
                  }
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Page Title (TR)", "Sayfa Başlığı (TR)")}
                </label>
                <input
                  className="input"
                  value={metaVal.title_tr}
                  onChange={(e) =>
                    setMetaVal({ ...metaVal, title_tr: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Page Intro (EN)", "Sayfa Giriş Yazısı (EN)")}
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
                  {t("Page Intro (TR)", "Sayfa Giriş Yazısı (TR)")}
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
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              <Save size={15} aria-hidden="true" />
              <span>
                {saving
                  ? t("Saving...", "Kaydediliyor...")
                  : t(
                      "Save People Classifications & Page Settings",
                      "Sınıflandırmaları ve Sayfa Ayarlarını Kaydet"
                    )}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
