"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Building2,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Save,
  User,
  UserPlus,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type { MemberProfile } from "@/lib/member-auth";

type AuthMode = "login" | "register" | "forgot";

export function AccountView({
  initialMember,
}: {
  initialMember: MemberProfile | null;
}) {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawNext = searchParams.get("next") || "";
  const safeNext =
    rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "";

  const [member, setMember] = useState<MemberProfile | null>(initialMember);
  const [mode, setMode] = useState<AuthMode>("login");

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  // Register form
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regAffiliation, setRegAffiliation] = useState("");
  const [regRole, setRegRole] = useState("");
  const [regPass, setRegPass] = useState("");

  // Forgot password form
  const [forgotEmail, setForgotEmail] = useState("");
  const [devResetUrl, setDevResetUrl] = useState("");

  // Profile edit form
  const [profName, setProfName] = useState(initialMember?.full_name || "");
  const [profAffiliation, setProfAffiliation] = useState(
    initialMember?.affiliation || ""
  );
  const [profRole, setProfRole] = useState(initialMember?.title_role || "");
  const [profBio, setProfBio] = useState(initialMember?.bio || "");

  // Password change form
  const [currPass, setCurrPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  const notifyHeader = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("origemus-member-change"));
    }
  };

  const applySignedInMember = (m: MemberProfile) => {
    setMember(m);
    setProfName(m.full_name);
    setProfAffiliation(m.affiliation);
    setProfRole(m.title_role);
    setProfBio(m.bio);
    notifyHeader();
    if (safeNext) {
      router.push(safeNext);
      router.refresh();
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/member/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPass }),
      });
      const data = (await res.json()) as {
        error?: string;
        member?: MemberProfile;
      };
      if (!res.ok || !data.member) {
        setErrorMsg(
          data.error || t("Invalid email or password.", "E-posta veya şifre hatalı.")
        );
        return;
      }
      applySignedInMember(data.member);
      setLoginPass("");
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/member/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: regName,
          email: regEmail,
          affiliation: regAffiliation,
          title_role: regRole,
          password: regPass,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        member?: MemberProfile;
      };
      if (!res.ok || !data.member) {
        setErrorMsg(
          data.error || t("Could not create account.", "Üyelik oluşturulamadı.")
        );
        return;
      }
      applySignedInMember(data.member);
      setRegPass("");
      setStatusMsg(
        t("Welcome to Origemus! Your account is ready.", "Origemus'a hoş geldiniz! Üyeliğiniz oluşturuldu.")
      );
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    setDevResetUrl("");
    try {
      const res = await fetch("/api/member/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail }),
      });
      const data = (await res.json()) as {
        error?: string;
        sent?: boolean;
        devResetUrl?: string;
      };
      if (!res.ok) {
        setErrorMsg(
          data.error || t("Could not send reset link.", "Sıfırlama bağlantısı gönderilemedi.")
        );
        return;
      }
      setStatusMsg(
        t(
          "If an account exists for that email, a password reset link has been sent.",
          "Bu e-posta adresine kayıtlı bir üyelik varsa şifre sıfırlama bağlantısı gönderildi."
        )
      );
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/member/logout", { method: "POST" });
    setMember(null);
    setStatusMsg("");
    setErrorMsg("");
    notifyHeader();
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg("");
    setStatusMsg("");
    try {
      const res = await fetch("/api/member/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: profName,
          affiliation: profAffiliation,
          title_role: profRole,
          bio: profBio,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        member?: MemberProfile;
      };
      if (!res.ok || !data.member) {
        setErrorMsg(
          data.error || t("Failed to update profile.", "Profil güncellenemedi.")
        );
        return;
      }
      applySignedInMember(data.member);
      setStatusMsg(t("Profile saved.", "Profil bilgileriniz güncellendi."));
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    if (newPass !== confirmPass) {
      setErrorMsg(
        t("New passwords do not match.", "Yeni şifreler birbiriyle eşleşmiyor.")
      );
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/member/me", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currPass,
          new_password: newPass,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setErrorMsg(
          data.error || t("Could not update password.", "Şifre güncellenemedi.")
        );
        return;
      }
      setCurrPass("");
      setNewPass("");
      setConfirmPass("");
      setStatusMsg(
        t("Password updated successfully.", "Şifreniz başarıyla güncellendi.")
      );
    } finally {
      setBusy(false);
    }
  };

  if (!member) {
    return (
      <>
        <section className="page-hero">
          <div className="container">
            <div className="kicker">
              {t("ORIGEMUS // MEMBER PORTAL", "ORIGEMUS // ÜYELİK PORTALI")}
            </div>
            <h1 className="page-title">
              {mode === "login"
                ? t("Sign In", "Giriş Yap")
                : mode === "register"
                ? t("Create an Account", "Üye Ol")
                : t("Reset Password", "Şifre Sıfırla")}
            </h1>
            <p className="lead-text">
              {t(
                "Sign in or register for an Origemus researcher & student account.",
                "Origemus araştırmacı ve öğrenci hesabınıza giriş yapın veya yeni üyelik oluşturun."
              )}
            </p>
          </div>
        </section>

        <section className="page-section">
          <div className="container account-shell">
            <div className="sci-card account-card">
              <div className="account-tablist" role="tablist">
                <button
                  type="button"
                  role="tab"
                  className="account-tab-btn"
                  aria-selected={mode === "login"}
                  onClick={() => {
                    setMode("login");
                    setErrorMsg("");
                    setStatusMsg("");
                  }}
                >
                  <LogIn size={13} aria-hidden="true" />
                  <span>{t("Sign In", "Giriş Yap")}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  className="account-tab-btn"
                  aria-selected={mode === "register"}
                  onClick={() => {
                    setMode("register");
                    setErrorMsg("");
                    setStatusMsg("");
                  }}
                >
                  <UserPlus size={13} aria-hidden="true" />
                  <span>{t("Sign Up", "Üye Ol")}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  className="account-tab-btn"
                  aria-selected={mode === "forgot"}
                  onClick={() => {
                    setMode("forgot");
                    setErrorMsg("");
                    setStatusMsg("");
                  }}
                >
                  <KeyRound size={13} aria-hidden="true" />
                  <span>{t("Reset", "Şifre Sıfırla")}</span>
                </button>
              </div>

              {safeNext && (
                <div className="callout-note" role="alert" style={{ borderColor: "var(--accent)" }}>
                  <strong>
                    {t(
                      "Members Only Content:",
                      "Yalnızca Site Üyeleri Girebilir:"
                    )}
                  </strong>{" "}
                  {t(
                    "Only signed-in site members can access this content. Please sign in or create an account to continue.",
                    "Bu içeriğe yalnızca site üyeleri girebilir. Devam etmek için lütfen giriş yapın veya ücretsiz üye olun."
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="callout-note" style={{ borderColor: "var(--danger)" }}>
                  {errorMsg}
                </div>
              )}
              {statusMsg && <div className="callout-note">{statusMsg}</div>}
              {devResetUrl && (
                <div className="callout-note">
                  <div className="mono" style={{ fontSize: "11.5px", marginBottom: "4px" }}>
                    {t("Reset link (local mail preview):", "Şifre sıfırlama bağlantısı:")}
                  </div>
                  <Link href={devResetUrl} className="mono" style={{ wordBreak: "break-all" }}>
                    {devResetUrl}
                  </Link>
                </div>
              )}

              {mode === "login" && (
                <form onSubmit={handleLogin} style={{ display: "grid", gap: "14px" }}>
                  <div className="field-group">
                    <label htmlFor="m-login-email" className="field-label">
                      {t("Email Address", "E-posta Adresi")}
                    </label>
                    <input
                      id="m-login-email"
                      type="email"
                      className="input"
                      required
                      autoComplete="email"
                      placeholder="ornek@origemus.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="m-login-pass" className="field-label">
                      {t("Password", "Şifre")}
                    </label>
                    <input
                      id="m-login-pass"
                      type="password"
                      className="input"
                      required
                      autoComplete="current-password"
                      value={loginPass}
                      onChange={(e) => setLoginPass(e.target.value)}
                    />
                  </div>
                  <div className="account-form-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => {
                        setMode("forgot");
                        setForgotEmail(loginEmail);
                        setErrorMsg("");
                        setStatusMsg("");
                      }}
                    >
                      {t("Forgot password?", "Şifremi unuttum")}
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={busy}>
                      <LogIn size={14} />
                      <span>
                        {busy
                          ? t("Signing in...", "Giriş yapılıyor...")
                          : t("Sign In", "Giriş Yap")}
                      </span>
                    </button>
                  </div>
                </form>
              )}

              {mode === "register" && (
                <form onSubmit={handleRegister} style={{ display: "grid", gap: "14px" }}>
                  <div className="field-group">
                    <label htmlFor="m-reg-name" className="field-label">
                      {t("Full Name *", "Ad Soyad *")}
                    </label>
                    <input
                      id="m-reg-name"
                      type="text"
                      className="input"
                      required
                      placeholder={t("e.g. Ayşe Demir", "Örn. Ayşe Demir")}
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="m-reg-email" className="field-label">
                      {t("Email Address *", "E-posta Adresi *")}
                    </label>
                    <input
                      id="m-reg-email"
                      type="email"
                      className="input"
                      required
                      autoComplete="email"
                      placeholder="ayse@universite.edu.tr"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                    />
                  </div>
                  <div className="grid-2">
                    <div className="field-group">
                      <label htmlFor="m-reg-affil" className="field-label">
                        {t("Affiliation (optional)", "Kurum / Üniversite (opsiyonel)")}
                      </label>
                      <input
                        id="m-reg-affil"
                        type="text"
                        className="input"
                        placeholder={t("University / Org", "Üniversite / Kurum")}
                        value={regAffiliation}
                        onChange={(e) => setRegAffiliation(e.target.value)}
                      />
                    </div>
                    <div className="field-group">
                      <label htmlFor="m-reg-role" className="field-label">
                        {t("Title / Role (optional)", "Ünvan / Rol (opsiyonel)")}
                      </label>
                      <input
                        id="m-reg-role"
                        type="text"
                        className="input"
                        placeholder={t("Student / Researcher", "Öğrenci / Araştırmacı")}
                        value={regRole}
                        onChange={(e) => setRegRole(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="field-group">
                    <label htmlFor="m-reg-pass" className="field-label">
                      {t("Password (min 6 chars) *", "Şifre (en az 6 karakter) *")}
                    </label>
                    <input
                      id="m-reg-pass"
                      type="password"
                      className="input"
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={regPass}
                      onChange={(e) => setRegPass(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    <UserPlus size={14} />
                    <span>
                      {busy
                        ? t("Creating account...", "Üyelik oluşturuluyor...")
                        : t("Create Account", "Üye Ol")}
                    </span>
                  </button>
                </form>
              )}

              {mode === "forgot" && (
                <form
                  onSubmit={handleForgotPassword}
                  style={{ display: "grid", gap: "14px" }}
                >
                  <p className="muted" style={{ fontSize: "13.5px", margin: 0 }}>
                    {t(
                      "Enter your registered email address and we will send you a password reset link.",
                      "Kayıtlı e-posta adresinizi girin; size şifre sıfırlama bağlantısı gönderelim."
                    )}
                  </p>
                  <div className="field-group">
                    <label htmlFor="m-forgot-email" className="field-label">
                      {t("Email Address", "E-posta Adresi")}
                    </label>
                    <input
                      id="m-forgot-email"
                      type="email"
                      className="input"
                      required
                      placeholder="ornek@origemus.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    <Mail size={14} />
                    <span>
                      {busy
                        ? t("Sending...", "Gönderiliyor...")
                        : t("Send Reset Link", "Sıfırlama Bağlantısı Gönder")}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </>
    );
  }

  const initials = (member.full_name || member.email || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">
            {t("ORIGEMUS // MY PROFILE", "ORIGEMUS // PROFİLİM")}
          </div>
          <div className="profile-hero-row">
            <div className="profile-hero-identity">
              <div className="profile-hero-avatar mono" aria-hidden="true">
                {initials || "U"}
              </div>
              <div style={{ minWidth: 0 }}>
                <h1 className="page-title" style={{ marginBottom: "4px" }}>
                  {member.full_name}
                </h1>
                <p className="lead-text profile-hero-sub">
                  <span>{member.email}</span>
                  {member.title_role ? <span> · {member.title_role}</span> : null}
                  {member.affiliation ? <span> · {member.affiliation}</span> : null}
                </p>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm profile-signout-btn"
              onClick={handleLogout}
            >
              <LogOut size={14} />
              <span>{t("Sign Out", "Çıkış Yap")}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {errorMsg && (
            <div className="callout-note mb-3" style={{ borderColor: "var(--danger)" }}>
              {errorMsg}
            </div>
          )}
          {statusMsg && <div className="callout-note mb-3">{statusMsg}</div>}

          <div className="profile-grid">
            {/* Profile Details Card */}
            <form
              onSubmit={handleUpdateProfile}
              className="sci-card profile-card"
            >
              <div className="profile-card-head">
                <User size={16} style={{ color: "var(--accent)" }} />
                <h2>{t("Profile Information", "Profil Bilgilerim")}</h2>
              </div>

              <div className="grid-2">
                <div className="field-group">
                  <label htmlFor="prof-name" className="field-label">
                    {t("Full Name", "Ad Soyad")}
                  </label>
                  <input
                    id="prof-name"
                    className="input"
                    required
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="prof-email" className="field-label">
                    {t("Email Address", "E-posta Adresi")}
                  </label>
                  <input
                    id="prof-email"
                    className="input"
                    disabled
                    value={member.email}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="field-group">
                  <label htmlFor="prof-affil" className="field-label">
                    <Building2 size={12} style={{ marginRight: "4px" }} />
                    {t("Affiliation / University", "Kurum / Üniversite")}
                  </label>
                  <input
                    id="prof-affil"
                    className="input"
                    value={profAffiliation}
                    onChange={(e) => setProfAffiliation(e.target.value)}
                  />
                </div>

                <div className="field-group">
                  <label htmlFor="prof-role" className="field-label">
                    {t("Title / Role", "Ünvan / Rol")}
                  </label>
                  <input
                    id="prof-role"
                    className="input"
                    value={profRole}
                    onChange={(e) => setProfRole(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="prof-bio" className="field-label">
                  {t(
                    "Research Interests / Bio",
                    "Araştırma İlgi Alanları / Biyografi"
                  )}
                </label>
                <textarea
                  id="prof-bio"
                  className="textarea"
                  value={profBio}
                  onChange={(e) => setProfBio(e.target.value)}
                />
              </div>

              <div className="profile-card-actions">
                <button
                  type="submit"
                  className="btn btn-primary btn-sm"
                  disabled={busy}
                >
                  <Save size={14} />
                  <span>
                    {busy
                      ? t("Saving...", "Kaydediliyor...")
                      : t("Save Profile", "Profili Kaydet")}
                  </span>
                </button>
              </div>
            </form>

            {/* Change Password Card */}
            <form
              onSubmit={handleChangePassword}
              className="sci-card profile-card"
            >
              <div className="profile-card-head">
                <KeyRound size={16} style={{ color: "var(--accent)" }} />
                <h2>{t("Change Password", "Şifre Güncelle")}</h2>
              </div>

              <div className="field-group">
                <label htmlFor="prof-curr-pass" className="field-label">
                  {t("Current Password", "Mevcut Şifre")}
                </label>
                <input
                  id="prof-curr-pass"
                  type="password"
                  className="input"
                  required
                  value={currPass}
                  onChange={(e) => setCurrPass(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="prof-new-pass" className="field-label">
                  {t(
                    "New Password (min 6 chars)",
                    "Yeni Şifre (en az 6 karakter)"
                  )}
                </label>
                <input
                  id="prof-new-pass"
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="prof-conf-pass" className="field-label">
                  {t("Confirm New Password", "Yeni Şifre (Tekrar)")}
                </label>
                <input
                  id="prof-conf-pass"
                  type="password"
                  className="input"
                  required
                  minLength={6}
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                />
              </div>

              <div className="profile-card-actions">
                <button type="submit" className="btn btn-sm" disabled={busy}>
                  <KeyRound size={14} />
                  <span>{t("Update Password", "Şifreyi Güncelle")}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
