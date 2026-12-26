"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { OrigemusWordmark } from "@/components/OrigemusLogo";

export function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const { t } = useLang();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(
          data.error ||
            t("Invalid username or password.", "Kullanıcı adı veya şifre hatalı.")
        );
      } else {
        onSuccess();
      }
    } catch {
      setError(t("Network error.", "Ağ hatası."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="container"
      style={{
        minBlockSize: "100dvh",
        display: "grid",
        placeItems: "center",
        paddingBlock: "40px",
      }}
    >
      <div className="sci-card" style={{ inlineSize: "100%", maxWidth: "420px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <OrigemusWordmark width={168} />
          <Link href="/" className="btn btn-sm btn-ghost">
            <ArrowLeft size={13} />
            <span>{t("Site", "Site")}</span>
          </Link>
        </div>

        <h1 className="section-title" style={{ marginTop: "6px" }}>
          {t("Content Management Sign-In", "İçerik Yönetimi Girişi")}
        </h1>
        <p className="muted" style={{ fontSize: "13.5px" }}>
          {t(
            "Sign in to edit pages, publications, projects, people, and highlights.",
            "Sayfaları, yayınları, projeleri, ekibi ve gündem kayıtlarını düzenlemek için giriş yapın."
          )}
        </p>

        <form
          onSubmit={handleSubmit}
          method="POST"
          style={{ display: "grid", gap: "14px", marginTop: "8px" }}
        >
          <div className="field-group">
            <label htmlFor="adm-user" className="field-label">
              {t("Username or Email", "Kullanıcı Adı veya E-posta")}
            </label>
            <input
              id="adm-user"
              name="username"
              type="text"
              className="input"
              required
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t("admin or user@origemus.com", "admin veya ornek@origemus.com")}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label htmlFor="adm-pass" className="field-label">
              {t("Password", "Şifre")}
            </label>
            <div style={{ display: "flex", gap: "6px" }}>
              <input
                id="adm-pass"
                name="password"
                type={showPass ? "text" : "password"}
                className="input"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                aria-pressed={showPass}
                aria-label={
                  showPass
                    ? t("Hide password", "Şifreyi gizle")
                    : t("Show password", "Şifreyi göster")
                }
                onClick={() => setShowPass((v) => !v)}
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="status"
              aria-live="polite"
              className="callout-note"
              style={{ borderColor: "var(--danger)", color: "var(--danger)" }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            <Lock size={14} />
            <span>
              {loading
                ? t("Authenticating...", "Doğrulanıyor...")
                : t("Sign In", "Giriş Yap")}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
