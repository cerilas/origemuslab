"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Mail, MapPin, Send } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type { GlobalSettings, PageMetaBlock } from "@/lib/types";

export function ContactView({
  meta,
  global,
}: {
  meta: PageMetaBlock;
  global: GlobalSettings;
}) {
  const { t } = useLang();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          organization,
          topic,
          message,
          website,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setStatusMsg({
          type: "err",
          text:
            data.error ||
            t(
              "Could not submit your inquiry. Please check the fields.",
              "Mesaj gönderilemedi. Lütfen alanları kontrol edin."
            ),
        });
      } else {
        setStatusMsg({
          type: "ok",
          text: t(
            "Your inquiry has been recorded. Thank you for reaching out.",
            "Mesajınız kaydedildi. İletişime geçtiğiniz için teşekkür ederiz."
          ),
        });
        setName("");
        setEmail("");
        setOrganization("");
        setTopic("");
        setMessage("");
      }
    } catch {
      setStatusMsg({
        type: "err",
        text: t("Network error occurred.", "Ağ hatası oluştu."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">COMMUNICATION CHANNELS</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="grid-3">
            <article className="sci-card">
              <span className="sci-code">DIRECT // EMAIL</span>
              <h3>{t("Email", "E-posta")}</h3>
              <p className="mono" style={{ color: "var(--text-primary)" }}>
                {global.contact_email}
              </p>
              <div className="meta-row">
                <span className="badge badge-accent">
                  {t("Primary", "Birincil")}
                </span>
                <span className="badge">
                  {t(global.contact_response_en, global.contact_response_tr)}
                </span>
              </div>
              <div className="meta-row mt-2" style={{ marginTop: "auto" }}>
                <a
                  className="btn btn-sm btn-primary"
                  href={`mailto:${global.contact_email}?subject=Origemus%20-%20Inquiry`}
                >
                  <Mail size={13} />
                  <span>{t("Send email", "E-posta gönder")}</span>
                </a>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => handleCopy("email", global.contact_email)}
                >
                  {copiedKey === "email" ? (
                    <Check size={13} />
                  ) : (
                    <Copy size={13} />
                  )}
                  <span>
                    {copiedKey === "email"
                      ? t("Copied", "Kopyalandı")
                      : t("Copy", "Kopyala")}
                  </span>
                </button>
              </div>
            </article>

            <article className="sci-card">
              <span className="sci-code">CAMPUS // LOCATION</span>
              <h3>{t("Address", "Adres")}</h3>
              <p>
                {t(global.contact_address_en, global.contact_address_tr)}
              </p>
              <div className="meta-row">
                <span className="badge">{t("Location: Campus", "Konum: Kampüs")}</span>
              </div>
              <div className="meta-row mt-2" style={{ marginTop: "auto" }}>
                <a
                  className="btn btn-sm"
                  href={global.contact_map_query}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MapPin size={13} />
                  <span>{t("Open in Maps", "Haritada aç")}</span>
                  <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    handleCopy(
                      "addr",
                      t(global.contact_address_en, global.contact_address_tr)
                    )
                  }
                >
                  {copiedKey === "addr" ? (
                    <Check size={13} />
                  ) : (
                    <Copy size={13} />
                  )}
                  <span>
                    {copiedKey === "addr"
                      ? t("Copied", "Kopyalandı")
                      : t("Copy", "Kopyala")}
                  </span>
                </button>
              </div>
            </article>

            <article className="sci-card">
              <span className="sci-code">ALIGNMENT // CHECKLIST</span>
              <h3>{t("Scope notes", "Kapsam notu")}</h3>
              <p>
                {t(
                  global.contact_scope_notes_en,
                  global.contact_scope_notes_tr
                )}
              </p>
              <div className="meta-row mt-2" style={{ marginTop: "auto" }}>
                <Link href="/training-consulting" className="btn btn-sm">
                  {t("Training & Consulting", "Eğitim & Danışmanlık")}
                </Link>
                <Link href="/projects" className="btn btn-sm">
                  {t("Projects & Demos", "Projeler & Demolar")}
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container grid-2">
          <div className="sci-card">
            <span className="sci-code">INQUIRY FORM // DIRECT DISPATCH</span>
            <h2 className="section-title">
              {t("Send an Inquiry", "Talep Formu")}
            </h2>

            <form
              onSubmit={handleSubmit}
              method="POST"
              style={{ display: "grid", gap: "12px", marginTop: "8px" }}
            >
              <input
                type="text"
                name="website"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                tabIndex={-1}
                aria-hidden="true"
                className="visually-hidden"
                autoComplete="off"
              />

              <div className="field-group">
                <label htmlFor="c-name" className="field-label">
                  {t("Full name *", "Ad Soyad *")}
                </label>
                <input
                  id="c-name"
                  name="name"
                  type="text"
                  className="input"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="c-email" className="field-label">
                  {t("Email *", "E-posta *")}
                </label>
                <input
                  id="c-email"
                  name="email"
                  type="email"
                  className="input"
                  required
                  autoComplete="email"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid-2">
                <div className="field-group">
                  <label htmlFor="c-org" className="field-label">
                    {t("Institution / Organization", "Kurum / Kuruluş")}
                  </label>
                  <input
                    id="c-org"
                    name="organization"
                    type="text"
                    className="input"
                    autoComplete="organization"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="c-topic" className="field-label">
                    {t("Topic", "Konu")}
                  </label>
                  <select
                    id="c-topic"
                    name="topic"
                    className="select"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                  >
                    <option value="">{t("Select topic...", "Konu seçin...")}</option>
                    <option value="Research Collaboration">
                      {t("Research Collaboration", "Araştırma İşbirliği")}
                    </option>
                    <option value="Training & Workshop">
                      {t("Training & Workshop", "Eğitim & Atölye")}
                    </option>
                    <option value="Consulting">
                      {t("Consulting", "Danışmanlık")}
                    </option>
                    <option value="Publications / Project Inquiry">
                      {t("Publications / Project Inquiry", "Yayın / Proje Talebi")}
                    </option>
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="c-msg" className="field-label">
                  {t("Scope summary & message *", "Kapsam özeti & mesaj *")}
                </label>
                <textarea
                  id="c-msg"
                  name="message"
                  className="textarea"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              {statusMsg && (
                <div
                  role="status"
                  aria-live="polite"
                  className="callout-note"
                  style={{
                    borderColor:
                      statusMsg.type === "ok"
                        ? "var(--success)"
                        : "var(--danger)",
                    color:
                      statusMsg.type === "ok"
                        ? "var(--success)"
                        : "var(--danger)",
                  }}
                >
                  {statusMsg.text}
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  <Send size={14} />
                  <span>
                    {submitting
                      ? t("Sending...", "Gönderiliyor...")
                      : t("Submit inquiry", "Talebi gönder")}
                  </span>
                </button>
              </div>
            </form>
          </div>

          <div style={{ display: "grid", gap: "14px", alignContent: "start" }}>
            <div className="map-frame" aria-label="Campus Map">
              <iframe
                title="Origemus Campus Location"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={global.contact_map_embed_url}
                style={{ width: "100%", height: "100%", border: 0 }}
              />
            </div>

            <div className="callout-note">
              {t(global.contact_footer_note_en, global.contact_footer_note_tr)}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
