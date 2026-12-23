"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, Trash2, Upload } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type { ContactMessage } from "@/lib/types";

interface UploadedAsset {
  filename: string;
  url: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
}

export function MediaManager({ onMutate }: { onMutate?: () => void }) {
  const { t } = useLang();
  const [items, setItems] = useState<UploadedAsset[]>([]);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState("");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const refreshMedia = async () => {
    const res = await fetch("/api/media");
    if (res.ok) {
      const data = (await res.json()) as {
        items: UploadedAsset[];
      };
      setItems(data.items);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/media")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items: UploadedAsset[] } | null) => {
        if (active && data) {
          setItems(data.items);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    preserveFilenames = false
  ) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList).filter((f) => !f.name.startsWith("_") && !f.name.endsWith(".json"));
    if (files.length === 0) {
      e.target.value = "";
      return;
    }
    setUploading(true);
    setMsg("");
    let okCount = 0;
    let failCount = 0;
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setMsg(
          t(
            `Uploading ${i + 1} / ${files.length}: ${file.name}...`,
            `Yükleniyor ${i + 1} / ${files.length}: ${file.name}...`
          )
        );
        const fd = new FormData();
        fd.append("file", file);
        if (preserveFilenames) {
          fd.append("exactFilename", file.name);
        }
        const res = await fetch("/api/media", { method: "POST", body: fd });
        if (res.ok) okCount += 1;
        else failCount += 1;
      }
      setMsg(
        failCount > 0
          ? t(
              `Uploaded ${okCount} file(s), ${failCount} failed.`,
              `${okCount} dosya yüklendi, ${failCount} başarısız.`
            )
          : t(
              `${okCount} file(s) uploaded and saved to database.`,
              `${okCount} dosya yüklendi ve veritabanına kalıcı olarak kaydedildi.`
            )
      );
      await refreshMedia();
      onMutate?.();
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleDelete = async (filename: string) => {
    const res = await fetch(`/uploads/${encodeURIComponent(filename)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      await refreshMedia();
      onMutate?.();
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">
            {t("Media Library", "Medya Kütüphanesi")}
          </h2>
          <p className="muted" style={{ fontSize: "13px" }}>
            {t(
              "Upload images or PDF documents to use across pages, projects, and team profiles.",
              "Sayfalarda, projelerde ve ekip profillerinde kullanmak üzere görsel veya PDF yükleyin."
            )}
          </p>
        </div>
        <div className="admin-inline-row">
          <label className="btn btn-sm" style={{ cursor: "pointer" }}>
            <Upload size={14} />
            <span>
              {uploading
                ? t("Uploading...", "Yükleniyor...")
                : t("Restore Backup (Keep Names)", "Yedekten Geri Yükle (İsimleri Koru)")}
            </span>
            <input
              type="file"
              accept="image/*,application/pdf"
              multiple
              onChange={(e) => handleUpload(e, true)}
              className="visually-hidden"
              disabled={uploading}
            />
          </label>
          <label className="btn btn-primary btn-sm" style={{ cursor: "pointer" }}>
            <Upload size={14} />
            <span>{uploading ? t("Uploading...", "Yükleniyor...") : t("Upload File(s)", "Dosya Yükle")}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              multiple
              onChange={(e) => handleUpload(e, false)}
              className="visually-hidden"
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      {msg && <div className="callout-note mt-2">{msg}</div>}

      <div
        className="admin-table-wrap mt-3"
        tabIndex={0}
        role="region"
        aria-label={t("Media Library", "Medya Kütüphanesi")}
      >
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t("Preview", "Önizleme")}</th>
              <th>{t("Filename", "Dosya Adı")}</th>
              <th className="admin-col-desktop">{t("Type", "Tür")}</th>
              <th className="admin-col-desktop">{t("Size", "Boyut")}</th>
              <th>URL</th>
              <th>{t("Actions", "İşlemler")}</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6} className="muted">
                  {t(
                    "No uploaded files yet. Default site visuals remain active.",
                    "Henüz yüklenmiş dosya yok. Varsayılan site görselleri kullanılmaya devam eder."
                  )}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.filename}>
                  <td>
                    {item.mime_type.startsWith("image/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.url}
                        alt={item.filename}
                        style={{
                          width: "44px",
                          height: "44px",
                          objectFit: "cover",
                          borderRadius: "6px",
                        }}
                      />
                    ) : (
                      <span className="badge">PDF</span>
                    )}
                  </td>
                  <td className="admin-cell-wrap">{item.filename}</td>
                  <td className="mono admin-col-desktop">{item.mime_type}</td>
                  <td className="mono admin-col-desktop">
                    {Math.round(item.size_bytes / 1024)} KB
                  </td>
                  <td className="mono admin-cell-wrap">{item.url}</td>
                  <td>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        type="button"
                        className="btn btn-sm"
                        onClick={() => copyUrl(item.url)}
                        aria-label={t("Copy URL", "URL Kopyala")}
                      >
                        {copiedUrl === item.url ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <Copy size={13} aria-hidden="true" />
                        )}
                        <span className="admin-btn-label">
                          {copiedUrl === item.url
                            ? t("Copied", "Kopyalandı")
                            : t("Copy URL", "URL Kopyala")}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(item.filename)}
                        aria-label={t("Delete file", "Dosyayı sil")}
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InboxManager({
  notificationEmail,
  onOpenNotificationSettings,
  onCountChange,
}: {
  notificationEmail?: string;
  onOpenNotificationSettings?: () => void;
  onCountChange?: (n: number) => void;
}) {
  const { lang, t } = useLang();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "new" | "read" | "archived"
  >("all");
  const [refreshing, setRefreshing] = useState(false);

  const refreshMessages = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/contact");
      if (res.ok) {
        const data = (await res.json()) as { items: ContactMessage[] };
        setMessages(data.items);
        onCountChange?.(data.items.filter((m) => m.status === "new").length);
      }
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/contact")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items: ContactMessage[] } | null) => {
        if (active && data) {
          setMessages(data.items);
          onCountChange?.(data.items.filter((m) => m.status === "new").length);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateStatus = async (id: number, status: string) => {
    await fetch("/api/contact", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await refreshMessages();
  };

  const remove = async (id: number) => {
    await fetch(`/api/contact?id=${id}`, { method: "DELETE" });
    await refreshMessages();
  };

  const filtered =
    statusFilter === "all"
      ? messages
      : messages.filter((m) => m.status === statusFilter);

  const formatDate = (iso: string) => {
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) return iso;
    return parsed.toLocaleString(lang === "tr" ? "tr-TR" : "en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div style={{ display: "grid", gap: "14px" }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h2 className="section-title">
            {t("Contact Inquiries", "Gelen İletişim Mesajları")}
          </h2>
          <span className="section-meta">
            {messages.filter((m) => m.status === "new").length}{" "}
            {t("NEW", "YENİ")} · {messages.length} {t("TOTAL", "TOPLAM")}
          </span>
        </div>
        <button
          type="button"
          className="btn btn-sm"
          disabled={refreshing}
          onClick={refreshMessages}
        >
          {refreshing ? t("Refreshing...", "Yenileniyor...") : t("Refresh", "Yenile")}
        </button>
      </div>

      {notificationEmail && (
        <div
          className="callout-note"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
            margin: 0,
          }}
        >
          <div>
            <strong>{t("Auto-mail recipient:", "Otomatik mail alıcısı:")}</strong>{" "}
            <span className="mono">{notificationEmail}</span>
          </div>
          {onOpenNotificationSettings && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={onOpenNotificationSettings}
            >
              {t("Change Recipient / Test Mail", "Alıcıyı Değiştir / Test Et")}
            </button>
          )}
        </div>
      )}

      <div className="meta-row" role="group" aria-label="Filter messages">
        {(
          [
            { id: "all", en: "All", tr: "Tümü" },
            { id: "new", en: "New", tr: "Yeni" },
            { id: "read", en: "Read", tr: "Okundu" },
            { id: "archived", en: "Archived", tr: "Arşiv" },
          ] as const
        ).map((f) => (
          <button
            key={f.id}
            type="button"
            className={`btn btn-sm ${
              statusFilter === f.id ? "btn-primary" : ""
            }`}
            onClick={() => setStatusFilter(f.id)}
          >
            {t(f.en, f.tr)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="callout-note">
          {t("No matching contact messages.", "Gösterilecek iletişim mesajı yok.")}
        </div>
      ) : (
        <div style={{ display: "grid", gap: "12px" }}>
          {filtered.map((m) => (
            <article key={m.id} className="sci-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                  <strong>{m.name}</strong> ·{" "}
                  <a href={`mailto:${m.email}`}>{m.email}</a>
                  {m.organization && (
                    <span className="muted"> ({m.organization})</span>
                  )}
                  <div className="muted mono" style={{ fontSize: "11px", marginTop: "2px" }}>
                    #{m.id} · {formatDate(m.created_at)}
                  </div>
                </div>
                <div className="meta-row">
                  <span
                    className={`badge ${
                      m.status === "new" ? "badge-accent" : ""
                    }`}
                  >
                    {m.status}
                  </span>
                  {m.topic && <span className="badge">{m.topic}</span>}
                </div>
              </div>
              <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{m.message}</p>
              <div className="meta-row">
                <a
                  href={`mailto:${m.email}?subject=${encodeURIComponent(
                    `Re: ${m.topic || "Origemus"}`
                  )}`}
                  className="btn btn-sm btn-primary"
                >
                  {t("Reply by Email", "E-posta ile Yanıtla")}
                </a>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() =>
                    updateStatus(m.id, m.status === "new" ? "read" : "new")
                  }
                >
                  {m.status === "new"
                    ? t("Mark Read", "Okundu İşaretle")
                    : t("Mark New", "Yeni İşaretle")}
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => updateStatus(m.id, "archived")}
                >
                  {t("Archive", "Arşivle")}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={() => remove(m.id)}
                >
                  <Trash2 size={13} />
                  <span>{t("Delete", "Sil")}</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function SecurityManager() {
  const { t } = useLang();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus({ ok: false, text: data.error || "Update failed" });
      } else {
        setStatus({
          ok: true,
          text: t("Admin password updated.", "Yönetici şifresi güncellendi."),
        });
        setCurrentPassword("");
        setNewPassword("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="section-title">
        {t("Admin Account Security", "Yönetici Hesap Güvenliği")}
      </h2>
      <p className="muted mt-1" style={{ fontSize: "13.5px" }}>
        {t(
          "Update your admin sign-in password.",
          "Yönetici paneli giriş şifrenizi güncelleyin."
        )}
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: "12px",
          maxWidth: "420px",
          marginTop: "18px",
        }}
      >
        <div className="field-group">
          <label htmlFor="sec-cur" className="field-label">
            {t("Current Password", "Mevcut Şifre")}
          </label>
          <input
            id="sec-cur"
            type="password"
            className="input"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </div>
        <div className="field-group">
          <label htmlFor="sec-new" className="field-label">
            {t("New Password (min 8 chars)", "Yeni Şifre (en az 8 karakter)")}
          </label>
          <input
            id="sec-new"
            type="password"
            className="input"
            required
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </div>
        {status && (
          <div
            role="status"
            className="callout-note"
            style={{
              borderColor: status.ok ? "var(--success)" : "var(--danger)",
              color: status.ok ? "var(--success)" : "var(--danger)",
            }}
          >
            {status.text}
          </div>
        )}
        <div>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? t("Saving...", "Kaydediliyor...")
              : t("Update Password", "Şifreyi Güncelle")}
          </button>
        </div>
      </form>
    </div>
  );
}
