"use client";

import React, { useEffect, useState } from "react";
import { Mail, Plus, Save, Send, Trash2, Upload } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { extractFromApaCitation } from "@/lib/author-publications";
import type {
  AboutMetricSource,
  AboutSettings,
  FullSiteData,
  GlobalSettings,
  HomeSettings,
  HomeShowcaseItem,
  HomeSpotlightSlide,
  PageMetaBlock,
  PagesMetaSettings,
  PublicationItem,
} from "@/lib/types";
import { DEFAULT_HOME_SHOWCASE_ITEMS } from "@/lib/home-showcase";

type SettingsSection = "global" | "home" | "about" | "pages_meta";

function DualInput({
  label,
  valEn,
  valTr,
  onChangeEn,
  onChangeTr,
  multiline = false,
}: {
  label: string;
  valEn: string;
  valTr: string;
  onChangeEn: (v: string) => void;
  onChangeTr: (v: string) => void;
  multiline?: boolean;
}) {
  return (
    <div style={{ display: "grid", gap: "8px" }}>
      <span className="field-label">{label}</span>
      <div className="grid-2">
        <div>
          <span className="muted mono" style={{ fontSize: "10px" }}>
            EN
          </span>
          {multiline ? (
            <textarea
              className="textarea"
              value={valEn}
              onChange={(e) => onChangeEn(e.target.value)}
            />
          ) : (
            <input
              type="text"
              className="input"
              value={valEn}
              onChange={(e) => onChangeEn(e.target.value)}
            />
          )}
        </div>
        <div>
          <span className="muted mono" style={{ fontSize: "10px" }}>
            TR
          </span>
          {multiline ? (
            <textarea
              className="textarea"
              value={valTr}
              onChange={(e) => onChangeTr(e.target.value)}
            />
          ) : (
            <input
              type="text"
              className="input"
              value={valTr}
              onChange={(e) => onChangeTr(e.target.value)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export function SiteSettingsEditor({
  section,
  siteData,
  counts,
  onSaved,
}: {
  section: SettingsSection;
  siteData: FullSiteData;
  counts?: {
    programs: number;
    projects: number;
    models: number;
    publications: number;
    people: number;
    training: number;
    highlights: number;
  };
  onSaved: (next: FullSiteData) => void;
}) {
  const { t } = useLang();
  const [globalVal, setGlobalVal] = useState<GlobalSettings>(siteData.global);
  const [homeVal, setHomeVal] = useState<HomeSettings>(siteData.home);
  const [aboutVal, setAboutVal] = useState<AboutSettings>(siteData.about);
  const [pagesVal, setPagesVal] = useState<PagesMetaSettings>(
    siteData.pages_meta
  );
  const [pubList, setPubList] = useState<PublicationItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [mailEnvStatus, setMailEnvStatus] = useState<{
    configured: boolean;
  } | null>(null);
  const [testingMail, setTestingMail] = useState(false);
  const [mailTestResult, setMailTestResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (section !== "home") return;
    let active = true;
    fetch("/api/admin/publications")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items: PublicationItem[] } | null) => {
        if (active && d?.items) {
          setPubList(d.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [section]);

  useEffect(() => {
    if (section !== "global") return;
    let active = true;
    fetch("/api/contact/test-mail")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { configured: boolean } | null) => {
        if (active && d) setMailEnvStatus(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [section]);

  const handleTestMail = async () => {
    setTestingMail(true);
    setMailTestResult(null);
    try {
      const recipient = (
        globalVal.notification_email ||
        globalVal.contact_email ||
        ""
      ).trim();
      const res = await fetch("/api/contact/test-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipient }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        recipients?: string[];
        error?: string;
      };
      if (res.status === 401) {
        setMailTestResult({
          ok: false,
          text: t(
            "Your session has expired. Please sign out and sign in again.",
            "Oturumunuzun süresi doldu. Lütfen çıkış yapıp tekrar giriş yapın."
          ),
        });
      } else if (res.ok && data.ok) {
        setMailTestResult({
          ok: true,
          text: t(
            `Test email sent to: ${(data.recipients || [recipient]).join(", ")}`,
            `Test e-postası gönderildi: ${(data.recipients || [recipient]).join(", ")}`
          ),
        });
      } else {
        setMailTestResult({
          ok: false,
          text:
            data.error ||
            t("Test email could not be sent.", "Test e-postası gönderilemedi."),
        });
      }
    } catch {
      setMailTestResult({
        ok: false,
        text: t("Network error while testing mail.", "Test sırasında ağ hatası oluştu."),
      });
    } finally {
      setTestingMail(false);
    }
  };

  const saveSection = async (key: SettingsSection, value: unknown) => {
    setSaving(true);
    setStatus("");
    try {
      const res = await fetch("/api/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      if (res.ok) {
        const updated = (await res.json()) as FullSiteData;
        onSaved(updated);
        setStatus(t("Changes saved.", "Değişiklikler kaydedildi."));
      } else if (res.status === 401) {
        setStatus(
          t(
            "Your session has expired. Please sign out and sign in again.",
            "Oturumunuzun süresi doldu. Lütfen çıkış yapıp tekrar giriş yapın."
          )
        );
      } else {
        setStatus(t("Failed to save.", "Kaydetme başarısız."));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/media", { method: "POST", body: fd });
    if (res.ok) {
      const data = (await res.json()) as { url: string };
      setGlobalVal((prev) => ({ ...prev, logo_url: data.url }));
    }
    e.target.value = "";
  };

  if (section === "global") {
    return (
      <div style={{ display: "grid", gap: "18px" }}>
        <div className="section-header">
          <h2 className="section-title">
            {t("Global Settings & Contact Info", "Genel Ayarlar & İletişim")}
          </h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={saving}
            onClick={() => saveSection("global", globalVal)}
          >
            <Save size={14} />
            <span>{saving ? t("Saving...", "Kaydediliyor...") : t("Save Changes", "Değişiklikleri Kaydet")}</span>
          </button>
        </div>

        {status && <div className="callout-note">{status}</div>}

        <div className="grid-2">
          <div className="field-group">
            <label className="field-label">Brand Name</label>
            <input
              className="input"
              value={globalVal.brand_name}
              onChange={(e) =>
                setGlobalVal({ ...globalVal, brand_name: e.target.value })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Logo URL / Upload</label>
            <div className="admin-inline-row">
              <input
                className="input"
                value={globalVal.logo_url}
                onChange={(e) =>
                  setGlobalVal({ ...globalVal, logo_url: e.target.value })
                }
              />
              <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                <Upload size={13} />
                <input
                  type="file"
                  accept="image/*"
                  className="visually-hidden"
                  onChange={handleLogoUpload}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="sci-card" style={{ display: "grid", gap: "8px" }}>
          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              cursor: "pointer",
              fontWeight: 700,
            }}
          >
            <input
              type="checkbox"
              checked={globalVal.splash_enabled !== false}
              onChange={(e) =>
                setGlobalVal({
                  ...globalVal,
                  splash_enabled: e.target.checked,
                })
              }
            />
            <span>
              {t(
                "Show animated Origemus logo splash screen on initial visit",
                "Site ilk açıldığında animasyonlu Origemus logo karşılama (splash) ekranını göster"
              )}
            </span>
          </label>
          <p className="muted" style={{ fontSize: "12.5px", margin: 0 }}>
            {t(
              "Plays once when visitors enter the site (not repeated between menu clicks, and can be skipped anytime).",
              "Ziyaretçi siteye girdiğinde bir kez oynar, menü geçişlerinde tekrar etmez ve istenirse anında geçilebilir."
            )}
          </p>
        </div>

        <DualInput
          label="Brand Tagline"
          valEn={globalVal.brand_tagline_en}
          valTr={globalVal.brand_tagline_tr}
          onChangeEn={(v) =>
            setGlobalVal({ ...globalVal, brand_tagline_en: v })
          }
          onChangeTr={(v) =>
            setGlobalVal({ ...globalVal, brand_tagline_tr: v })
          }
        />

        <DualInput
          label="Footer Copyright"
          valEn={globalVal.footer_copyright_en}
          valTr={globalVal.footer_copyright_tr}
          onChangeEn={(v) =>
            setGlobalVal({ ...globalVal, footer_copyright_en: v })
          }
          onChangeTr={(v) =>
            setGlobalVal({ ...globalVal, footer_copyright_tr: v })
          }
        />

        <div className="field-group">
          <label className="field-label">Primary Contact Email</label>
          <input
            className="input"
            value={globalVal.contact_email}
            onChange={(e) =>
              setGlobalVal({ ...globalVal, contact_email: e.target.value })
            }
          />
        </div>

        <div className="sci-card" style={{ display: "grid", gap: "12px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Mail size={16} style={{ color: "var(--accent)" }} />
              <strong>
                {t(
                  "Form Email Notifications",
                  "İletişim Formu E-posta Bildirimleri"
                )}
              </strong>
            </div>
            {mailEnvStatus && (
              <span
                className={`badge ${
                  mailEnvStatus.configured ? "badge-accent" : ""
                }`}
              >
                {mailEnvStatus.configured
                  ? t("Email Service Active", "E-posta Servisi Aktif")
                  : t(
                      "Email Service Not Configured",
                      "E-posta Servisi Ayarlı Değil"
                    )}
              </span>
            )}
          </div>

          <div className="field-group" style={{ margin: 0 }}>
            <label htmlFor="notification-email-input" className="field-label">
              {t(
                "Send Form Notifications To",
                "Bildirimleri Şuraya Gönder (E-posta)"
              )}
            </label>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <input
                id="notification-email-input"
                className="input"
                style={{ flex: "1 1 260px" }}
                placeholder="bildirim@origemus.com, yedek@cerilas.com"
                value={globalVal.notification_email ?? ""}
                onChange={(e) =>
                  setGlobalVal({
                    ...globalVal,
                    notification_email: e.target.value,
                  })
                }
              />
              <button
                type="button"
                className="btn btn-sm"
                disabled={testingMail}
                onClick={handleTestMail}
              >
                <Send size={13} />
                <span>
                  {testingMail
                    ? t("Sending...", "Gönderiliyor...")
                    : t("Send Test Mail", "Test Mail Gönder")}
                </span>
              </button>
            </div>
            <p className="muted" style={{ fontSize: "12px", marginTop: "6px" }}>
              {t(
                "New contact form messages appear under Contact Inquiries and are automatically emailed to the address above. Separate multiple addresses with commas.",
                "İletişim formundan gelen tüm mesajlar Gelen Mesajlar bölümünde listelenir ve yukarıdaki adrese otomatik e-posta olarak gönderilir. Birden fazla adres için virgül kullanabilirsiniz."
              )}
            </p>
          </div>

          {mailTestResult && (
            <div
              className="callout-note"
              style={{
                borderColor: mailTestResult.ok
                  ? "var(--accent)"
                  : "var(--danger)",
                margin: 0,
              }}
            >
              {mailTestResult.text}
            </div>
          )}
        </div>

        <DualInput
          label="Response SLA Badge"
          valEn={globalVal.contact_response_en}
          valTr={globalVal.contact_response_tr}
          onChangeEn={(v) =>
            setGlobalVal({ ...globalVal, contact_response_en: v })
          }
          onChangeTr={(v) =>
            setGlobalVal({ ...globalVal, contact_response_tr: v })
          }
        />

        <DualInput
          label="Address"
          valEn={globalVal.contact_address_en}
          valTr={globalVal.contact_address_tr}
          onChangeEn={(v) =>
            setGlobalVal({ ...globalVal, contact_address_en: v })
          }
          onChangeTr={(v) =>
            setGlobalVal({ ...globalVal, contact_address_tr: v })
          }
        />

        <div className="grid-2">
          <div className="field-group">
            <label className="field-label">Maps Link URL</label>
            <input
              className="input"
              value={globalVal.contact_map_query}
              onChange={(e) =>
                setGlobalVal({
                  ...globalVal,
                  contact_map_query: e.target.value,
                })
              }
            />
          </div>
          <div className="field-group">
            <label className="field-label">Maps Embed URL</label>
            <input
              className="input"
              value={globalVal.contact_map_embed_url}
              onChange={(e) =>
                setGlobalVal({
                  ...globalVal,
                  contact_map_embed_url: e.target.value,
                })
              }
            />
          </div>
        </div>

        <DualInput
          label="Contact Scope Notes"
          valEn={globalVal.contact_scope_notes_en}
          valTr={globalVal.contact_scope_notes_tr}
          multiline
          onChangeEn={(v) =>
            setGlobalVal({ ...globalVal, contact_scope_notes_en: v })
          }
          onChangeTr={(v) =>
            setGlobalVal({ ...globalVal, contact_scope_notes_tr: v })
          }
        />

        <DualInput
          label="Contact Footer Note"
          valEn={globalVal.contact_footer_note_en}
          valTr={globalVal.contact_footer_note_tr}
          multiline
          onChangeEn={(v) =>
            setGlobalVal({ ...globalVal, contact_footer_note_en: v })
          }
          onChangeTr={(v) =>
            setGlobalVal({ ...globalVal, contact_footer_note_tr: v })
          }
        />
      </div>
    );
  }

  if (section === "home") {
    const journalFirst = [
      ...pubList.filter((p) => p.pub_type === "journal"),
      ...pubList.filter((p) => p.pub_type !== "journal"),
    ];
    const currentSlides: HomeSpotlightSlide[] = [0, 1, 2].map((idx) => {
      const existing = homeVal.spotlight_slides?.[idx];
      if (existing) return existing;
      const fb = journalFirst[idx];
      return {
        publication_id: fb?.id ?? null,
        kicker_en: idx === 0 ? "WIND ENERGY · FEATURED ARTICLE" : "",
        kicker_tr: idx === 0 ? "RÜZGÂR ENERJİSİ · SEÇİLMİŞ MAKALE" : "",
        title_en: "",
        title_tr: "",
        summary_en:
          idx === 0
            ? "A turbine slows the wind behind it. How does this affect the best layout for the entire wind farm?"
            : "",
        summary_tr:
          idx === 0
            ? "Bir türbin arkasındaki rüzgârı yavaşlatır. Bu etkiyi hesaba katınca en iyi yerleşim nasıl değişir?"
            : "",
        visual_mode: idx === 0 ? "wind" : "cover",
        custom_image_url: "",
      };
    });

    const updateSlide = (idx: number, patch: Partial<HomeSpotlightSlide>) => {
      const next = [...currentSlides];
      next[idx] = { ...next[idx], ...patch };
      setHomeVal({ ...homeVal, spotlight_slides: next });
    };

    const handleSelectPublication = (idx: number, pubIdRaw: string) => {
      const pubId = pubIdRaw ? Number(pubIdRaw) : null;
      const chosen = pubId ? pubList.find((p) => p.id === pubId) : null;
      if (!chosen) {
        updateSlide(idx, { publication_id: null });
        return;
      }
      const parsedEn = extractFromApaCitation(chosen.citation_en, chosen.year);
      const parsedTr = extractFromApaCitation(
        chosen.citation_tr || chosen.citation_en,
        chosen.year
      );
      updateSlide(idx, {
        publication_id: chosen.id,
        kicker_en: `${chosen.category_en || "Selected Article"} · ${chosen.year}`,
        kicker_tr: `${chosen.category_tr || "Seçilmiş Makale"} · ${chosen.year}`,
        title_en: parsedEn.title || "",
        title_tr: parsedTr.title || "",
        summary_en:
          [parsedEn.venue, parsedEn.authors ? `Authors: ${parsedEn.authors}` : ""]
            .filter(Boolean)
            .join(" — ") || "",
        summary_tr:
          [parsedTr.venue, parsedTr.authors ? `Yazarlar: ${parsedTr.authors}` : ""]
            .filter(Boolean)
            .join(" — ") || "",
      });
    };

    return (
      <div style={{ display: "grid", gap: "18px" }}>
        <div className="section-header">
          <h2 className="section-title">
            {t("Homepage Content", "Ana Sayfa İçeriği")}
          </h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={saving}
            onClick={() => saveSection("home", homeVal)}
          >
            <Save size={14} />
            <span>{saving ? t("Saving...", "Kaydediliyor...") : t("Save Changes", "Değişiklikleri Kaydet")}</span>
          </button>
        </div>

        {status && <div className="callout-note">{status}</div>}

        {/* Featured 3 Articles Carousel Selector */}
        <div className="sci-card" style={{ display: "grid", gap: "14px" }}>
          <div>
            <span className="sci-code">
              {t(
                "FEATURED 3-ARTICLE CAROUSEL (BELOW LEAD SCIENTIST)",
                "SEÇİLMİŞ 3 MAKALE VİTRİNİ (BAŞ ARAŞTIRMACI ALTI KAYDIRILABİLİR ALAN)"
              )}
            </span>
            <p className="muted" style={{ fontSize: "12.5px", marginTop: "4px" }}>
              {t(
                "Choose the 3 articles displayed in the swipeable spotlight showcase right below the Lead Scientist section. Selecting a publication auto-fills its title and citation summary.",
                "Baş Araştırmacı (Lead Scientist) kutusunun hemen altındaki kaydırılabilir vitrinde gösterilecek 3 makaleyi seçin. Listeden bir yayın seçtiğinizde başlık ve özet otomatik doldurulur; dilerseniz özel soru/başlık yazabilirsiniz."
              )}
            </p>
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            {currentSlides.map((slide, idx) => (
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
                    {t(`ARTICLE SLIDE #${idx + 1}`, `${idx + 1}. MAKALE SLAYTI`)}
                  </span>
                </div>

                <div className="grid-2">
                  <div className="field-group">
                    <label className="field-label">
                      {t("Select Publication", "Yayınlardan Makale Seçin")}
                    </label>
                    <select
                      className="select"
                      value={slide.publication_id ? String(slide.publication_id) : ""}
                      onChange={(e) =>
                        handleSelectPublication(idx, e.target.value)
                      }
                    >
                      <option value="">
                        {t("— Select a publication —", "— Bir makale / yayın seçin —")}
                      </option>
                      {pubList.map((pub) => {
                        const parsed = extractFromApaCitation(
                          pub.citation_en,
                          pub.year
                        );
                        const label = `[${pub.year}] ${
                          parsed.title || pub.citation_en
                        }`.slice(0, 95);
                        return (
                          <option key={pub.id} value={String(pub.id)}>
                            {label}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="field-group">
                    <label className="field-label">
                      {t("Slide Visual Style", "Slayt Görseli")}
                    </label>
                    <select
                      className="select"
                      value={slide.visual_mode || "cover"}
                      onChange={(e) =>
                        updateSlide(idx, {
                          visual_mode: e.target.value as
                            | "wind"
                            | "cover"
                            | "custom",
                        })
                      }
                    >
                      <option value="cover">
                        {t(
                          "Publication Cover Image",
                          "Seçili Makalenin Kapak Görseli"
                        )}
                      </option>
                      <option value="wind">
                        {t(
                          "Origemus Wind Wake Illustration",
                          "Kurumsal Rüzgâr Gölgesi İllüstrasyonu"
                        )}
                      </option>
                      <option value="custom">
                        {t("Custom Image URL / Upload", "Özel Görsel Yükle")}
                      </option>
                    </select>
                  </div>
                </div>

                {slide.visual_mode === "custom" && (
                  <div className="field-group">
                    <label className="field-label">
                      {t("Custom Slide Image", "Özel Slayt Görseli")}
                    </label>
                    <div className="admin-inline-row">
                      <input
                        className="input"
                        value={slide.custom_image_url || ""}
                        placeholder="/uploads/..."
                        onChange={(e) =>
                          updateSlide(idx, { custom_image_url: e.target.value })
                        }
                      />
                      <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                        <Upload size={13} />
                        <input
                          type="file"
                          accept="image/*"
                          className="visually-hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append("file", file);
                            const res = await fetch("/api/media", {
                              method: "POST",
                              body: fd,
                            });
                            if (res.ok) {
                              const data = (await res.json()) as { url: string };
                              updateSlide(idx, { custom_image_url: data.url });
                            }
                            e.target.value = "";
                          }}
                        />
                      </label>
                    </div>
                  </div>
                )}

                <DualInput
                  label={t(
                    "Top Badge / Kicker (optional)",
                    "Üst Etiket (opsiyonel, boşsa yayın türünden gelir)"
                  )}
                  valEn={slide.kicker_en || ""}
                  valTr={slide.kicker_tr || ""}
                  onChangeEn={(v) => updateSlide(idx, { kicker_en: v })}
                  onChangeTr={(v) => updateSlide(idx, { kicker_tr: v })}
                />

                <DualInput
                  label={t(
                    "Headline / Question (leave blank to use article title)",
                    "Vitrin Başlığı (boş bırakılırsa makale başlığı gösterilir)"
                  )}
                  valEn={slide.title_en || ""}
                  valTr={slide.title_tr || ""}
                  onChangeEn={(v) => updateSlide(idx, { title_en: v })}
                  onChangeTr={(v) => updateSlide(idx, { title_tr: v })}
                />

                <DualInput
                  label={t(
                    "Short Summary (leave blank for citation summary)",
                    "Kısa Açıklama (boş bırakılırsa yazar ve dergi özeti gösterilir)"
                  )}
                  valEn={slide.summary_en || ""}
                  valTr={slide.summary_tr || ""}
                  multiline
                  onChangeEn={(v) => updateSlide(idx, { summary_en: v })}
                  onChangeTr={(v) => updateSlide(idx, { summary_tr: v })}
                />
              </div>
            ))}
          </div>

          <DualInput
            label={t(
              "Bottom CTA Button ('See all research areas')",
              "Alt Buton Yazısı ('Tüm araştırma alanlarını gör')"
            )}
            valEn={homeVal.spotlight_all_areas_en || "See all research areas"}
            valTr={
              homeVal.spotlight_all_areas_tr || "Tüm araştırma alanlarını gör"
            }
            onChangeEn={(v) =>
              setHomeVal({ ...homeVal, spotlight_all_areas_en: v })
            }
            onChangeTr={(v) =>
              setHomeVal({ ...homeVal, spotlight_all_areas_tr: v })
            }
          />

          <div className="field-group" style={{ maxWidth: "300px" }}>
            <label className="field-label">
              {t(
                "Homepage Authors & Team Limit",
                "Ana Sayfa Yazarlar & Ekip Gösterim Limiti"
              )}
            </label>
            <input
              type="number"
              min={8}
              max={60}
              className="input"
              value={homeVal.home_team_limit || 24}
              onChange={(e) =>
                setHomeVal({
                  ...homeVal,
                  home_team_limit: Math.max(8, Number(e.target.value) || 24),
                })
              }
            />
          </div>
        </div>

        <DualInput
          label="Hero Kicker"
          valEn={homeVal.hero_kicker_en}
          valTr={homeVal.hero_kicker_tr}
          onChangeEn={(v) => setHomeVal({ ...homeVal, hero_kicker_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, hero_kicker_tr: v })}
        />
        <DualInput
          label="Hero Title"
          valEn={homeVal.hero_title_en}
          valTr={homeVal.hero_title_tr}
          onChangeEn={(v) => setHomeVal({ ...homeVal, hero_title_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, hero_title_tr: v })}
        />
        <DualInput
          label="Hero Subtitle"
          valEn={homeVal.hero_subtitle_en}
          valTr={homeVal.hero_subtitle_tr}
          multiline
          onChangeEn={(v) => setHomeVal({ ...homeVal, hero_subtitle_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, hero_subtitle_tr: v })}
        />
        <DualInput
          label="Hero Proof Line"
          valEn={homeVal.hero_proof_en}
          valTr={homeVal.hero_proof_tr}
          onChangeEn={(v) => setHomeVal({ ...homeVal, hero_proof_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, hero_proof_tr: v })}
        />

        <DualInput
          label="Intro Section Title"
          valEn={homeVal.intro_title_en}
          valTr={homeVal.intro_title_tr}
          onChangeEn={(v) => setHomeVal({ ...homeVal, intro_title_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, intro_title_tr: v })}
        />
        <DualInput
          label="Intro Section Text"
          valEn={homeVal.intro_text_en}
          valTr={homeVal.intro_text_tr}
          multiline
          onChangeEn={(v) => setHomeVal({ ...homeVal, intro_text_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, intro_text_tr: v })}
        />

        <DualInput
          label="Three Pillars Heading"
          valEn={homeVal.pillars_title_en}
          valTr={homeVal.pillars_title_tr}
          onChangeEn={(v) => setHomeVal({ ...homeVal, pillars_title_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, pillars_title_tr: v })}
        />

        <div style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="field-label">Research Pillars</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setHomeVal({
                  ...homeVal,
                  pillars: [
                    ...homeVal.pillars,
                    {
                      code: `0${homeVal.pillars.length + 1} · PILLAR`,
                      title_en: "",
                      title_tr: "",
                      text_en: "",
                      text_tr: "",
                    },
                  ],
                })
              }
            >
              <Plus size={12} /> Add Pillar
            </button>
          </div>
          {homeVal.pillars.map((p, idx) => (
            <div key={idx} className="sci-card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                <input
                  className="input"
                  value={p.code}
                  onChange={(e) => {
                    const next = [...homeVal.pillars];
                    next[idx] = { ...p, code: e.target.value };
                    setHomeVal({ ...homeVal, pillars: next });
                  }}
                />
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() =>
                    setHomeVal({
                      ...homeVal,
                      pillars: homeVal.pillars.filter((_, i) => i !== idx),
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <DualInput
                label={`Pillar ${idx + 1} Title`}
                valEn={p.title_en}
                valTr={p.title_tr}
                onChangeEn={(v) => {
                  const next = [...homeVal.pillars];
                  next[idx] = { ...p, title_en: v };
                  setHomeVal({ ...homeVal, pillars: next });
                }}
                onChangeTr={(v) => {
                  const next = [...homeVal.pillars];
                  next[idx] = { ...p, title_tr: v };
                  setHomeVal({ ...homeVal, pillars: next });
                }}
              />
              <DualInput
                label={`Pillar ${idx + 1} Description`}
                valEn={p.text_en}
                valTr={p.text_tr}
                multiline
                onChangeEn={(v) => {
                  const next = [...homeVal.pillars];
                  next[idx] = { ...p, text_en: v };
                  setHomeVal({ ...homeVal, pillars: next });
                }}
                onChangeTr={(v) => {
                  const next = [...homeVal.pillars];
                  next[idx] = { ...p, text_tr: v };
                  setHomeVal({ ...homeVal, pillars: next });
                }}
              />
              <div className="field-group">
                <label className="field-label">Pillar Visual Image URL</label>
                <div className="admin-inline-row">
                  <input
                    className="input"
                    value={p.image_url || ""}
                    placeholder="/img/visuals/pillar-gametheory.jpg"
                    onChange={(e) => {
                      const next = [...homeVal.pillars];
                      next[idx] = { ...p, image_url: e.target.value };
                      setHomeVal({ ...homeVal, pillars: next });
                    }}
                  />
                  <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                    <Upload size={13} />
                    <input
                      type="file"
                      accept="image/*"
                      className="visually-hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/media", { method: "POST", body: fd });
                        if (res.ok) {
                          const data = (await res.json()) as { url: string };
                          const next = [...homeVal.pillars];
                          next[idx] = { ...p, image_url: data.url };
                          setHomeVal({ ...homeVal, pillars: next });
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Interactive Showcase (Decision Frameworks in Action) */}
        {(() => {
          const showcaseItems: HomeShowcaseItem[] =
            Array.isArray(homeVal.showcase_items) &&
            homeVal.showcase_items.length > 0
              ? homeVal.showcase_items
              : DEFAULT_HOME_SHOWCASE_ITEMS;

          const updateShowcaseItem = (
            idx: number,
            patch: Partial<HomeShowcaseItem>
          ) => {
            const next = [...showcaseItems];
            next[idx] = { ...next[idx], ...patch };
            setHomeVal({ ...homeVal, showcase_items: next });
          };

          return (
            <div className="sci-card" style={{ display: "grid", gap: "14px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span className="sci-code">
                    {t(
                      "INTERACTIVE SHOWCASE (DECISION FRAMEWORKS IN ACTION)",
                      "İNTERAKTİF VİTRİN (UYGULAMALI KARAR ÇERÇEVELERİ)"
                    )}
                  </span>
                  <p className="muted" style={{ fontSize: "12.5px", marginTop: "4px" }}>
                    {t(
                      "Edit the section heading, tabs, descriptions, images, target links, and metric boxes of the Interactive Showcase on the homepage.",
                      "Ana sayfadaki İnteraktif Vitrin bölümünün başlığını, sekmelerini, açıklamalarını, görsellerini, bağlantılarını ve metrik kutularını düzenleyin."
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    setHomeVal({
                      ...homeVal,
                      showcase_items: [
                        ...showcaseItems,
                        {
                          id: `tab-${Date.now()}`,
                          tab_en: "New Framework",
                          tab_tr: "Yeni Çerçeve",
                          badge: `SYSTEM // 0${showcaseItems.length + 1}`,
                          title_en: "Framework Title",
                          title_tr: "Çerçeve Başlığı",
                          desc_en: "",
                          desc_tr: "",
                          image_url: "/img/visuals/lab-uav.jpg",
                          href: "/projects",
                          stats: [
                            { k: "METRIC 1", v: "Value 1" },
                            { k: "METRIC 2", v: "Value 2" },
                            { k: "METRIC 3", v: "Value 3" },
                          ],
                        },
                      ],
                    })
                  }
                >
                  + {t("Add Tab", "Sekme Ekle")}
                </button>
              </div>

              <DualInput
                label={t("Kicker Badge", "Üst Etiket")}
                valEn={homeVal.showcase_kicker_en || "INTERACTIVE SHOWCASE"}
                valTr={homeVal.showcase_kicker_tr || "İNTERAKTİF VİTRİN"}
                onChangeEn={(v) =>
                  setHomeVal({ ...homeVal, showcase_kicker_en: v })
                }
                onChangeTr={(v) =>
                  setHomeVal({ ...homeVal, showcase_kicker_tr: v })
                }
              />

              <DualInput
                label={t("Section Title", "Bölüm Başlığı")}
                valEn={
                  homeVal.showcase_title_en || "Decision Frameworks in Action"
                }
                valTr={
                  homeVal.showcase_title_tr || "Uygulamalı Karar Çerçeveleri"
                }
                onChangeEn={(v) =>
                  setHomeVal({ ...homeVal, showcase_title_en: v })
                }
                onChangeTr={(v) =>
                  setHomeVal({ ...homeVal, showcase_title_tr: v })
                }
              />

              <DualInput
                label={t(
                  "Right Button Label (leave blank for automatic project count)",
                  "Sağ Buton Yazısı (boşsa otomatik proje sayısı gösterilir)"
                )}
                valEn={homeVal.showcase_cta_en || ""}
                valTr={homeVal.showcase_cta_tr || ""}
                onChangeEn={(v) =>
                  setHomeVal({ ...homeVal, showcase_cta_en: v })
                }
                onChangeTr={(v) =>
                  setHomeVal({ ...homeVal, showcase_cta_tr: v })
                }
              />

              <div style={{ display: "grid", gap: "12px" }}>
                {showcaseItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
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
                        {t(`TAB #${idx + 1}`, `${idx + 1}. SEKME`)} ·{" "}
                        {item.tab_tr || item.tab_en}
                      </span>
                      {showcaseItems.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() =>
                            setHomeVal({
                              ...homeVal,
                              showcase_items: showcaseItems.filter(
                                (_, i) => i !== idx
                              ),
                            })
                          }
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>

                    <DualInput
                      label={t("Tab Label", "Sekme Adı")}
                      valEn={item.tab_en}
                      valTr={item.tab_tr}
                      onChangeEn={(v) =>
                        updateShowcaseItem(idx, { tab_en: v })
                      }
                      onChangeTr={(v) =>
                        updateShowcaseItem(idx, { tab_tr: v })
                      }
                    />

                    <div className="grid-2">
                      <div className="field-group">
                        <label className="field-label">
                          {t("Badge Code", "Rozet Kodu")}
                        </label>
                        <input
                          className="input"
                          value={item.badge}
                          onChange={(e) =>
                            updateShowcaseItem(idx, { badge: e.target.value })
                          }
                        />
                      </div>
                      <div className="field-group">
                        <label className="field-label">
                          {t("Target Link (href)", "Hedef Bağlantı (href)")}
                        </label>
                        <input
                          className="input"
                          value={item.href}
                          onChange={(e) =>
                            updateShowcaseItem(idx, { href: e.target.value })
                          }
                        />
                      </div>
                    </div>

                    <DualInput
                      label={t("Panel Title", "Panel Başlığı")}
                      valEn={item.title_en}
                      valTr={item.title_tr}
                      onChangeEn={(v) =>
                        updateShowcaseItem(idx, { title_en: v })
                      }
                      onChangeTr={(v) =>
                        updateShowcaseItem(idx, { title_tr: v })
                      }
                    />

                    <DualInput
                      label={t("Description", "Açıklama")}
                      valEn={item.desc_en}
                      valTr={item.desc_tr}
                      multiline
                      onChangeEn={(v) =>
                        updateShowcaseItem(idx, { desc_en: v })
                      }
                      onChangeTr={(v) =>
                        updateShowcaseItem(idx, { desc_tr: v })
                      }
                    />

                    <div className="field-group">
                      <label className="field-label">
                        {t("Showcase Image", "Vitrin Görseli")}
                      </label>
                      <div className="admin-inline-row">
                        <input
                          className="input"
                          value={item.image_url || ""}
                          onChange={(e) =>
                            updateShowcaseItem(idx, {
                              image_url: e.target.value,
                            })
                          }
                        />
                        <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                          <Upload size={13} />
                          <input
                            type="file"
                            accept="image/*"
                            className="visually-hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append("file", file);
                              const res = await fetch("/api/media", {
                                method: "POST",
                                body: fd,
                              });
                              if (res.ok) {
                                const data = (await res.json()) as {
                                  url: string;
                                };
                                updateShowcaseItem(idx, {
                                  image_url: data.url,
                                });
                              }
                              e.target.value = "";
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="grid-3">
                      {[0, 1, 2].map((si) => {
                        const stat = item.stats?.[si] || { k: "", v: "" };
                        return (
                          <div
                            key={si}
                            className="field-group"
                            style={{ gap: "6px" }}
                          >
                            <label className="field-label">
                              {t(`Stat #${si + 1}`, `${si + 1}. Metrik`)}
                            </label>
                            <input
                              className="input"
                              placeholder="KEY"
                              value={stat.k}
                              onChange={(e) => {
                                const nextStats = [...(item.stats || [])];
                                nextStats[si] = { ...stat, k: e.target.value };
                                updateShowcaseItem(idx, { stats: nextStats });
                              }}
                            />
                            <input
                              className="input"
                              placeholder="Value"
                              value={stat.v}
                              onChange={(e) => {
                                const nextStats = [...(item.stats || [])];
                                nextStats[si] = { ...stat, v: e.target.value };
                                updateShowcaseItem(idx, { stats: nextStats });
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })()}

        <DualInput
          label="Quick Links Heading"
          valEn={homeVal.quicklinks_title_en}
          valTr={homeVal.quicklinks_title_tr}
          onChangeEn={(v) => setHomeVal({ ...homeVal, quicklinks_title_en: v })}
          onChangeTr={(v) => setHomeVal({ ...homeVal, quicklinks_title_tr: v })}
        />

        <div style={{ display: "grid", gap: "12px" }}>
          <span className="field-label">Quick Link Cards</span>
          {homeVal.quicklinks.map((ql, idx) => (
            <div key={idx} className="sci-card">
              <input
                className="input"
                placeholder="Href (e.g. /research-programs)"
                value={ql.href}
                onChange={(e) => {
                  const next = [...homeVal.quicklinks];
                  next[idx] = { ...ql, href: e.target.value };
                  setHomeVal({ ...homeVal, quicklinks: next });
                }}
              />
              <DualInput
                label="Title"
                valEn={ql.title_en}
                valTr={ql.title_tr}
                onChangeEn={(v) => {
                  const next = [...homeVal.quicklinks];
                  next[idx] = { ...ql, title_en: v };
                  setHomeVal({ ...homeVal, quicklinks: next });
                }}
                onChangeTr={(v) => {
                  const next = [...homeVal.quicklinks];
                  next[idx] = { ...ql, title_tr: v };
                  setHomeVal({ ...homeVal, quicklinks: next });
                }}
              />
              <DualInput
                label="Subtitle"
                valEn={ql.sub_en}
                valTr={ql.sub_tr}
                onChangeEn={(v) => {
                  const next = [...homeVal.quicklinks];
                  next[idx] = { ...ql, sub_en: v };
                  setHomeVal({ ...homeVal, quicklinks: next });
                }}
                onChangeTr={(v) => {
                  const next = [...homeVal.quicklinks];
                  next[idx] = { ...ql, sub_tr: v };
                  setHomeVal({ ...homeVal, quicklinks: next });
                }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === "about") {
    return (
      <div style={{ display: "grid", gap: "18px" }}>
        <div className="section-header">
          <h2 className="section-title">
            {t("About Page Content", "Hakkında Sayfası İçeriği")}
          </h2>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={saving}
            onClick={() => saveSection("about", aboutVal)}
          >
            <Save size={14} />
            <span>{saving ? t("Saving...", "Kaydediliyor...") : t("Save Changes", "Değişiklikleri Kaydet")}</span>
          </button>
        </div>

        {status && <div className="callout-note">{status}</div>}

        <DualInput
          label="Page Title"
          valEn={aboutVal.page_title_en}
          valTr={aboutVal.page_title_tr}
          onChangeEn={(v) => setAboutVal({ ...aboutVal, page_title_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, page_title_tr: v })}
        />
        <DualInput
          label="Value Proposition"
          valEn={aboutVal.value_prop_en}
          valTr={aboutVal.value_prop_tr}
          multiline
          onChangeEn={(v) => setAboutVal({ ...aboutVal, value_prop_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, value_prop_tr: v })}
        />
        <DualInput
          label="Narrative Paragraph 1"
          valEn={aboutVal.narrative_p1_en}
          valTr={aboutVal.narrative_p1_tr}
          multiline
          onChangeEn={(v) => setAboutVal({ ...aboutVal, narrative_p1_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, narrative_p1_tr: v })}
        />
        <DualInput
          label="Narrative Paragraph 2"
          valEn={aboutVal.narrative_p2_en}
          valTr={aboutVal.narrative_p2_tr}
          multiline
          onChangeEn={(v) => setAboutVal({ ...aboutVal, narrative_p2_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, narrative_p2_tr: v })}
        />

        <div style={{ display: "grid", gap: "10px" }}>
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
              <span className="field-label">
                {t(
                  "Numbers / Metrics Strip (Auto-Updating)",
                  "Rakamlarla Origemus Sayaçları (Otomatik Güncellenir)"
                )}
              </span>
              <p className="muted" style={{ fontSize: "12px", marginTop: "2px" }}>
                {t(
                  "Counters connected to an automatic source update live whenever records are added or removed.",
                  "Otomatik kaynağa bağlı sayaçlar; yayın, proje, araştırma alanı veya ekip üyesi eklendiğinde/silindiğinde canlı olarak güncellenir."
                )}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setAboutVal({
                  ...aboutVal,
                  metrics: [
                    ...aboutVal.metrics,
                    {
                      value: "10",
                      label_en: "Researchers",
                      label_tr: "Araştırmacı",
                      auto_source: "people",
                    },
                  ],
                })
              }
            >
              <Plus size={12} /> {t("Add Counter", "Sayaç Ekle")}
            </button>
          </div>

          <div className="grid-2">
            {aboutVal.metrics.map((m, idx) => {
              const src: AboutMetricSource = m.auto_source || "manual";
              const previewVal =
                src === "publications"
                  ? counts?.publications
                  : src === "programs"
                  ? counts?.programs
                  : src === "projects"
                  ? counts?.projects
                  : src === "models"
                  ? counts?.models
                  : src === "people"
                  ? counts?.people
                  : src === "highlights"
                  ? counts?.highlights
                  : src === "training"
                  ? counts?.training
                  : src === "latest_year"
                  ? siteData.last_updated.slice(0, 4)
                  : undefined;

              return (
                <div key={idx} className="sci-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span className="badge badge-accent mono">
                      {src === "manual"
                        ? t("Manual", "Manuel")
                        : `${t("Live:", "Canlı:")} ${previewVal ?? "Auto"}`}
                    </span>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={t("Remove counter", "Sayacı sil")}
                      onClick={() =>
                        setAboutVal({
                          ...aboutVal,
                          metrics: aboutVal.metrics.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="field-group">
                    <label className="field-label">
                      {t("Counter Source", "Veri Kaynağı")}
                    </label>
                    <select
                      className="select"
                      value={src}
                      onChange={(e) => {
                        const next = [...aboutVal.metrics];
                        next[idx] = {
                          ...m,
                          auto_source: e.target.value as AboutMetricSource,
                        };
                        setAboutVal({ ...aboutVal, metrics: next });
                      }}
                    >
                      <option value="publications">
                        {t("Auto: Publications Count", "Otomatik: Yayın Sayısı")}
                      </option>
                      <option value="programs">
                        {t(
                          "Auto: Research Programs Count",
                          "Otomatik: Araştırma Programı Sayısı"
                        )}
                      </option>
                      <option value="projects">
                        {t(
                          "Auto: Projects & Demos Count",
                          "Otomatik: Proje & Demo Sayısı"
                        )}
                      </option>
                      <option value="models">
                        {t(
                          "Auto: Model Library Count",
                          "Otomatik: Model Kütüphanesi Sayısı"
                        )}
                      </option>
                      <option value="people">
                        {t(
                          "Auto: Team & Researchers Count",
                          "Otomatik: Ekip & Araştırmacı Sayısı"
                        )}
                      </option>
                      <option value="highlights">
                        {t(
                          "Auto: News & Highlights Count",
                          "Otomatik: Haber & Gündem Sayısı"
                        )}
                      </option>
                      <option value="training">
                        {t(
                          "Auto: Training & Consulting Count",
                          "Otomatik: Eğitim & Danışmanlık Sayısı"
                        )}
                      </option>
                      <option value="latest_year">
                        {t(
                          "Auto: Latest Update Year",
                          "Otomatik: Son Güncelleme Yılı"
                        )}
                      </option>
                      <option value="manual">
                        {t("Manual Custom Text", "Manuel (Özel Değer)")}
                      </option>
                    </select>
                  </div>

                  {src === "manual" && (
                    <input
                      className="input mono"
                      placeholder="Value (e.g. 12+)"
                      value={m.value}
                      onChange={(e) => {
                        const next = [...aboutVal.metrics];
                        next[idx] = { ...m, value: e.target.value };
                        setAboutVal({ ...aboutVal, metrics: next });
                      }}
                    />
                  )}

                  <input
                    className="input"
                    placeholder="Label EN"
                    value={m.label_en}
                    onChange={(e) => {
                      const next = [...aboutVal.metrics];
                      next[idx] = { ...m, label_en: e.target.value };
                      setAboutVal({ ...aboutVal, metrics: next });
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Label TR"
                    value={m.label_tr}
                    onChange={(e) => {
                      const next = [...aboutVal.metrics];
                      next[idx] = { ...m, label_tr: e.target.value };
                      setAboutVal({ ...aboutVal, metrics: next });
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>

        <DualInput
          label="Research Scope Heading"
          valEn={aboutVal.scope_title_en}
          valTr={aboutVal.scope_title_tr}
          onChangeEn={(v) => setAboutVal({ ...aboutVal, scope_title_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, scope_title_tr: v })}
        />

        <div style={{ display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span className="field-label">Research Scope Cards</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                setAboutVal({
                  ...aboutVal,
                  scope_cards: [
                    ...aboutVal.scope_cards,
                    {
                      title_en: "",
                      title_tr: "",
                      text_en: "",
                      text_tr: "",
                      tags: [],
                    },
                  ],
                })
              }
            >
              <Plus size={12} /> Add Scope Card
            </button>
          </div>
          {aboutVal.scope_cards.map((sc, idx) => (
            <div key={idx} className="sci-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="sci-code">SCOPE CARD #{idx + 1}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() =>
                    setAboutVal({
                      ...aboutVal,
                      scope_cards: aboutVal.scope_cards.filter(
                        (_, i) => i !== idx
                      ),
                    })
                  }
                >
                  <Trash2 size={13} />
                </button>
              </div>
              <DualInput
                label="Title"
                valEn={sc.title_en}
                valTr={sc.title_tr}
                onChangeEn={(v) => {
                  const next = [...aboutVal.scope_cards];
                  next[idx] = { ...sc, title_en: v };
                  setAboutVal({ ...aboutVal, scope_cards: next });
                }}
                onChangeTr={(v) => {
                  const next = [...aboutVal.scope_cards];
                  next[idx] = { ...sc, title_tr: v };
                  setAboutVal({ ...aboutVal, scope_cards: next });
                }}
              />
              <DualInput
                label="Text"
                valEn={sc.text_en}
                valTr={sc.text_tr}
                onChangeEn={(v) => {
                  const next = [...aboutVal.scope_cards];
                  next[idx] = { ...sc, text_en: v };
                  setAboutVal({ ...aboutVal, scope_cards: next });
                }}
                onChangeTr={(v) => {
                  const next = [...aboutVal.scope_cards];
                  next[idx] = { ...sc, text_tr: v };
                  setAboutVal({ ...aboutVal, scope_cards: next });
                }}
              />
              <input
                className="input"
                placeholder="Tags (comma-separated)"
                value={sc.tags.join(", ")}
                onChange={(e) => {
                  const next = [...aboutVal.scope_cards];
                  next[idx] = {
                    ...sc,
                    tags: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  };
                  setAboutVal({ ...aboutVal, scope_cards: next });
                }}
              />
              <div className="field-group">
                <label className="field-label">Scope Cover Image URL / Upload</label>
                <div className="admin-inline-row">
                  <input
                    className="input"
                    placeholder="/uploads/... or /img/visuals/..."
                    value={sc.image_url || ""}
                    onChange={(e) => {
                      const next = [...aboutVal.scope_cards];
                      next[idx] = { ...sc, image_url: e.target.value };
                      setAboutVal({ ...aboutVal, scope_cards: next });
                    }}
                  />
                  <label className="btn btn-sm" style={{ cursor: "pointer" }}>
                    <Upload size={13} />
                    <input
                      type="file"
                      accept="image/*"
                      className="visually-hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/media", { method: "POST", body: fd });
                        if (res.ok) {
                          const data = (await res.json()) as { url: string };
                          const next = [...aboutVal.scope_cards];
                          next[idx] = { ...sc, image_url: data.url };
                          setAboutVal({ ...aboutVal, scope_cards: next });
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        <DualInput
          label="Founder Context Title"
          valEn={aboutVal.founder_title_en}
          valTr={aboutVal.founder_title_tr}
          onChangeEn={(v) => setAboutVal({ ...aboutVal, founder_title_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, founder_title_tr: v })}
        />
        <DualInput
          label="Founder Context Text"
          valEn={aboutVal.founder_text_en}
          valTr={aboutVal.founder_text_tr}
          multiline
          onChangeEn={(v) => setAboutVal({ ...aboutVal, founder_text_en: v })}
          onChangeTr={(v) => setAboutVal({ ...aboutVal, founder_text_tr: v })}
        />

        <DualInput
          label="Institutional Context Title"
          valEn={aboutVal.institutional_title_en}
          valTr={aboutVal.institutional_title_tr}
          onChangeEn={(v) =>
            setAboutVal({ ...aboutVal, institutional_title_en: v })
          }
          onChangeTr={(v) =>
            setAboutVal({ ...aboutVal, institutional_title_tr: v })
          }
        />
        <DualInput
          label="Institutional Context Text"
          valEn={aboutVal.institutional_text_en}
          valTr={aboutVal.institutional_text_tr}
          multiline
          onChangeEn={(v) =>
            setAboutVal({ ...aboutVal, institutional_text_en: v })
          }
          onChangeTr={(v) =>
            setAboutVal({ ...aboutVal, institutional_text_tr: v })
          }
        />
      </div>
    );
  }

  // pages_meta
  const pageKeys = Object.keys(pagesVal) as Array<keyof PagesMetaSettings>;
  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="section-header">
        <h2 className="section-title">
          {t("Page Intros & Notes", "Sayfa Başlıkları & Notlar")}
        </h2>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={saving}
          onClick={() => saveSection("pages_meta", pagesVal)}
        >
          <Save size={14} />
          <span>{saving ? t("Saving...", "Kaydediliyor...") : t("Save Changes", "Değişiklikleri Kaydet")}</span>
        </button>
      </div>

      {status && <div className="callout-note">{status}</div>}

      {pageKeys.map((pk) => {
        const block = pagesVal[pk];
        const updateBlock = (patch: Partial<PageMetaBlock>) =>
          setPagesVal({ ...pagesVal, [pk]: { ...block, ...patch } });
        return (
          <div key={pk} className="sci-card">
            <span className="sci-code">PAGE // {pk.toUpperCase()}</span>
            <DualInput
              label="Page Title"
              valEn={block.title_en}
              valTr={block.title_tr}
              onChangeEn={(v) => updateBlock({ title_en: v })}
              onChangeTr={(v) => updateBlock({ title_tr: v })}
            />
            <DualInput
              label="Intro Paragraph"
              valEn={block.intro_en}
              valTr={block.intro_tr}
              multiline
              onChangeEn={(v) => updateBlock({ intro_en: v })}
              onChangeTr={(v) => updateBlock({ intro_tr: v })}
            />
            {(block.subintro_en !== undefined ||
              block.subintro_tr !== undefined) && (
              <DualInput
                label="Secondary Intro / Note"
                valEn={block.subintro_en || ""}
                valTr={block.subintro_tr || ""}
                multiline
                onChangeEn={(v) => updateBlock({ subintro_en: v })}
                onChangeTr={(v) => updateBlock({ subintro_tr: v })}
              />
            )}
            {(block.box_title_en !== undefined ||
              block.box_text_en !== undefined) && (
              <>
                <DualInput
                  label="Section / Guide Box Title"
                  valEn={block.box_title_en || ""}
                  valTr={block.box_title_tr || ""}
                  onChangeEn={(v) => updateBlock({ box_title_en: v })}
                  onChangeTr={(v) => updateBlock({ box_title_tr: v })}
                />
                <DualInput
                  label="Section / Guide Box Text"
                  valEn={block.box_text_en || ""}
                  valTr={block.box_text_tr || ""}
                  multiline
                  onChangeEn={(v) => updateBlock({ box_text_en: v })}
                  onChangeTr={(v) => updateBlock({ box_text_tr: v })}
                />
              </>
            )}
            {(block.closing_title_en !== undefined ||
              block.closing_text_en !== undefined) && (
              <>
                <DualInput
                  label="Closing Box Title"
                  valEn={block.closing_title_en || ""}
                  valTr={block.closing_title_tr || ""}
                  onChangeEn={(v) => updateBlock({ closing_title_en: v })}
                  onChangeTr={(v) => updateBlock({ closing_title_tr: v })}
                />
                <DualInput
                  label="Closing Box Text"
                  valEn={block.closing_text_en || ""}
                  valTr={block.closing_text_tr || ""}
                  multiline
                  onChangeEn={(v) => updateBlock({ closing_text_en: v })}
                  onChangeTr={(v) => updateBlock({ closing_text_tr: v })}
                />
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
