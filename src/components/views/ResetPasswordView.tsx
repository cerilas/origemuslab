"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";

export function ResetPasswordView() {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (password.length < 6) {
      setErrorMsg(
        t(
          "Password must be at least 6 characters.",
          "Şifre en az 6 karakter olmalıdır."
        )
      );
      return;
    }
    if (password !== confirm) {
      setErrorMsg(t("Passwords do not match.", "Şifreler eşleşmiyor."));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/member/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(
          data.error || t("Could not reset password.", "Şifre sıfırlanamadı.")
        );
        return;
      }
      setDone(true);
      window.dispatchEvent(new Event("origemus-member-change"));
      setTimeout(() => {
        router.push("/account");
        router.refresh();
      }, 900);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="page-section">
      <div className="container" style={{ maxWidth: "480px" }}>
        <div className="sci-card" style={{ gap: "14px" }}>
          <span className="sci-code">
            {t("ORIGEMUS // PASSWORD RESET", "ORIGEMUS // ŞİFRE SIFIRLAMA")}
          </span>
          <h1 className="section-title">
            {t("Set a New Password", "Yeni Şifre Belirle")}
          </h1>

          {errorMsg && (
            <div className="callout-note" style={{ borderColor: "var(--danger)" }}>
              {errorMsg}
            </div>
          )}

          {done ? (
            <div className="callout-note">
              {t(
                "Your password has been updated. Redirecting to your profile...",
                "Şifreniz güncellendi. Profilinize yönlendiriliyorsunuz..."
              )}
            </div>
          ) : !token ? (
            <div className="callout-note" style={{ borderColor: "var(--danger)" }}>
              {t(
                "Reset token is missing. Please request a new reset link.",
                "Sıfırlama bağlantısı eksik. Lütfen yeni bir bağlantı isteyin."
              )}{" "}
              <Link href="/account">
                {t("Go to Account", "Hesap Sayfasına Git")}
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "grid", gap: "14px" }}>
              <div className="field-group">
                <label className="field-label">
                  {t(
                    "New Password (min 6 chars)",
                    "Yeni Şifre (en az 6 karakter)"
                  )}
                </label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Confirm Password", "Yeni Şifre (Tekrar)")}
                </label>
                <input
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                <KeyRound size={14} />
                <span>
                  {busy
                    ? t("Updating...", "Güncelleniyor...")
                    : t("Update Password", "Şifreyi Güncelle")}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
