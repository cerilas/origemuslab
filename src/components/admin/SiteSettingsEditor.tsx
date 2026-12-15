"use client";

import React, { useEffect, useState } from "react";
import { Mail, Plus, Save, Send, Trash2, Upload } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type {
  AboutSettings,
  FullSiteData,
  GlobalSettings,
  HomeSettings,
  PageMetaBlock,
  PagesMetaSettings,
} from "@/lib/types";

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
  onSaved,
}: {
  section: SettingsSection;
  siteData: FullSiteData;
  onSaved: (next: FullSiteData) => void;
}) {
  const { t } = useLang();
  const [globalVal, setGlobalVal] = useState<GlobalSettings>(siteData.global);
  const [homeVal, setHomeVal] = useState<HomeSettings>(siteData.home);
  const [aboutVal, setAboutVal] = useState<AboutSettings>(siteData.about);
  const [pagesVal, setPagesVal] = useState<PagesMetaSettings>(
    siteData.pages_meta
  );
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("");
  const [mailEnvStatus, setMailEnvStatus] = useState<{
    configured: boolean;
    hasBaseUrl: boolean;
    hasAuth: boolean;
    senderId: number;
  } | null>(null);
  const [testingMail, setTestingMail] = useState(false);
  const [mailTestResult, setMailTestResult] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (section !== "global") return;
    let active = true;
    fetch("/api/contact/test-mail")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            configured: boolean;
            hasBaseUrl: boolean;
            hasAuth: boolean;
            senderId: number;
          } | null
        ) => {
          if (active && d) setMailEnvStatus(d);
        }
      )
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
      if (res.ok && data.ok) {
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
        setStatus(t("Saved to PostgreSQL.", "PostgreSQL veritabanına kaydedildi."));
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
            <div style={{ display: "flex", gap: "8px" }}>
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
                  "Form Notification Delivery (Cerilas Mail API)",
                  "İletişim Formu Bildirim Ayarı (Cerilas Mail API)"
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
                  ? t(
                      `API Ready · Sender #${mailEnvStatus.senderId}`,
                      `API Hazır · Sender #${mailEnvStatus.senderId}`
                    )
                  : t(
                      "Env Missing (CERILAS_MAIL_BASE_URL / Auth)",
                      "Env Eksik (CERILAS_MAIL_BASE_URL / Auth)"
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
                "New contact form submissions are saved to Contact Inquiries and automatically emailed here via Cerilas Mail API (/api/mail/send). Separate multiple addresses with commas.",
                "İletişim formundan gelen tüm mesajlar Gelen Mesajlar bölümüne kaydedilir ve Cerilas Mail API (/api/mail/send) üzerinden buraya otomatik mail gönderilir. Birden fazla adres için virgül kullanabilirsiniz."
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

        <div className="field-group">
          <label className="field-label">Hero Visual Image URL</label>
          <div style={{ display: "flex", gap: "8px" }}>
            <input
              className="input"
              value={homeVal.hero_image_url || "/img/visuals/hero-system.jpg"}
              onChange={(e) =>
                setHomeVal({ ...homeVal, hero_image_url: e.target.value })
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
                  const res = await fetch("/api/media", { method: "POST", body: fd });
                  if (res.ok) {
                    const data = (await res.json()) as { url: string };
                    setHomeVal((prev) => ({ ...prev, hero_image_url: data.url }));
                  }
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        </div>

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
                <div style={{ display: "flex", gap: "8px" }}>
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
          <span className="field-label">Numbers / Metrics Strip</span>
          <div className="grid-2">
            {aboutVal.metrics.map((m, idx) => (
              <div key={idx} className="sci-card">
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
            ))}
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
                <div style={{ display: "flex", gap: "8px" }}>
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
