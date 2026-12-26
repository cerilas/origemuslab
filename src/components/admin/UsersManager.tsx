"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckSquare,
  KeyRound,
  Mail,
  Pencil,
  Plus,
  Save,
  Shield,
  Square,
  Trash2,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import {
  ALL_ASSIGNABLE_TABS,
  PERMISSION_TREE,
  type AdminRole,
  type AdminTabId,
} from "@/lib/admin-permissions";

interface ManagedUser {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: AdminRole;
  permissions: AdminTabId[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export function UsersManager({
  currentUsername,
}: {
  currentUsername: string;
}) {
  const { t } = useLang();
  const [items, setItems] = useState<ManagedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [tempPassNote, setTempPassNote] = useState("");

  // Modal state
  const dialogRef = useRef<HTMLDialogElement>(null);
  const delDialogRef = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedUser | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<AdminRole>("editor");
  const [permissions, setPermissions] = useState<AdminTabId[]>([
    "overview",
    "security",
  ]);
  const [isActive, setIsActive] = useState(true);
  const [sendEmailOnCreate, setSendEmailOnCreate] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingPassId, setSendingPassId] = useState<number | null>(null);

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      if (res.ok) {
        const data = (await res.json()) as { items: ManagedUser[] };
        setItems(data.items || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openCreateModal = () => {
    setEditing(null);
    setFullName("");
    setEmail("");
    setUsername("");
    setRole("editor");
    setPermissions(["overview", "security"]);
    setIsActive(true);
    setSendEmailOnCreate(true);
    setErrorMsg("");
    dialogRef.current?.showModal();
  };

  const openEditModal = (user: ManagedUser) => {
    setEditing(user);
    setFullName(user.full_name);
    setEmail(user.email);
    setUsername(user.username);
    setRole(user.role);
    setPermissions(
      user.role === "super_admin" ? ALL_ASSIGNABLE_TABS : user.permissions
    );
    setIsActive(user.is_active);
    setErrorMsg("");
    dialogRef.current?.showModal();
  };

  const togglePermission = (tabId: AdminTabId) => {
    setPermissions((prev) =>
      prev.includes(tabId) ? prev.filter((id) => id !== tabId) : [...prev, tabId]
    );
  };

  const toggleGroup = (groupIds: AdminTabId[]) => {
    const allChecked = groupIds.every((id) => permissions.includes(id));
    if (allChecked) {
      setPermissions((prev) => prev.filter((id) => !groupIds.includes(id)));
    } else {
      setPermissions((prev) => Array.from(new Set([...prev, ...groupIds])));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");
    setStatusMsg("");
    setTempPassNote("");
    try {
      if (editing) {
        const res = await fetch(`/api/admin/users/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: fullName,
            email,
            role,
            permissions,
            is_active: isActive,
          }),
        });
        const data = (await res.json()) as { error?: string };
        if (!res.ok) {
          setErrorMsg(data.error || t("Failed to update user.", "Güncellenemedi."));
          return;
        }
        setStatusMsg(
          t("User permissions and details updated.", "Kullanıcı bilgileri ve yetkileri güncellendi.")
        );
        dialogRef.current?.close();
        await loadUsers();
      } else {
        const res = await fetch("/api/admin/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            full_name: fullName,
            email,
            username,
            role,
            permissions,
            is_active: isActive,
            send_password_email: sendEmailOnCreate,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          mail?: { sent: boolean; reason?: string };
          temporaryPassword?: string;
        };
        if (!res.ok) {
          setErrorMsg(data.error || t("Failed to create user.", "Kullanıcı oluşturulamadı."));
          return;
        }
        if (data.mail?.sent) {
          setStatusMsg(
            t(
              `User created and login password sent to ${email}.`,
              `Kullanıcı oluşturuldu ve giriş şifresi ${email} adresine gönderildi.`
            )
          );
        } else {
          setStatusMsg(
            t(
              "User created. Email delivery was skipped/unavailable — share the temporary password below.",
              "Kullanıcı oluşturuldu. E-posta servisi gönderemedi — aşağıdaki geçici şifreyi paylaşabilirsiniz."
            )
          );
          if (data.temporaryPassword) {
            setTempPassNote(
              `${email} -> ${t("Temporary Password", "Geçici Şifre")}: ${data.temporaryPassword}`
            );
          }
        }
        dialogRef.current?.close();
        await loadUsers();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSendPasswordReset = async (user: ManagedUser) => {
    setSendingPassId(user.id);
    setStatusMsg("");
    setErrorMsg("");
    setTempPassNote("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}/send-password`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        error?: string;
        mail?: { sent: boolean; reason?: string };
        temporaryPassword?: string;
      };
      if (!res.ok) {
        setErrorMsg(
          data.error ||
            t("Failed to send password email.", "Şifre sıfırlama maili gönderilemedi.")
        );
        return;
      }
      if (data.mail?.sent) {
        setStatusMsg(
          t(
            `New password generated and emailed to ${user.email}.`,
            `Yeni şifre oluşturuldu ve ${user.email} adresine e-posta ile gönderildi.`
          )
        );
      } else {
        setStatusMsg(
          t(
            "Password reset in database, but email delivery failed/skipped.",
            "Şifre sıfırlandı ancak e-posta gönderimi yapılamadı."
          )
        );
        if (data.temporaryPassword) {
          setTempPassNote(
            `${user.email || user.username} -> ${t("New Password", "Yeni Şifre")}: ${data.temporaryPassword}`
          );
        }
      }
    } finally {
      setSendingPassId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setErrorMsg(data.error || t("Could not delete user.", "Kullanıcı silinemedi."));
    } else {
      setStatusMsg(t("User deleted.", "Kullanıcı silindi."));
      await loadUsers();
    }
    delDialogRef.current?.close();
    setDeleteTarget(null);
  };

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="section-header">
        <div>
          <span className="sci-code">
            {t("SUPER ADMIN // ACCESS CONTROL", "SÜPER ADMİN // YETKİ YÖNETİMİ")}
          </span>
          <h2 className="section-title" style={{ marginTop: "4px" }}>
            {t("Users & Permissions", "Kullanıcılar & Yetki Yönetimi")}
          </h2>
          <p className="muted" style={{ fontSize: "13px", marginTop: "2px" }}>
            {t(
              "Add users, tick the admin sections they can access, send temporary login passwords via email, or reset access anytime.",
              "Yeni kullanıcılar ekleyin, erişebilecekleri sayfaları yetki ağacından seçin, e-posta ile şifre gönderin veya yetkilerini güncelleyin."
            )}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={openCreateModal}
        >
          <Plus size={14} />
          <span>{t("Add User", "Yeni Kullanıcı Ekle")}</span>
        </button>
      </div>

      {statusMsg && <div className="callout-note">{statusMsg}</div>}
      {errorMsg && (
        <div className="callout-note" style={{ borderColor: "var(--danger)" }}>
          {errorMsg}
        </div>
      )}
      {tempPassNote && (
        <div
          className="callout-note mono"
          style={{
            borderColor: "var(--accent)",
            background: "var(--accent-soft)",
            fontWeight: 700,
          }}
        >
          {tempPassNote}
        </div>
      )}

      {loading ? (
        <div className="callout-note">{t("Loading users...", "Kullanıcılar yükleniyor...")}</div>
      ) : (
        <div
          className="admin-table-wrap"
          tabIndex={0}
          role="region"
          aria-label={t("Users List", "Kullanıcı Listesi")}
        >
          <table className="admin-table admin-table-cards">
            <thead>
              <tr>
                <th>{t("User", "Kullanıcı")}</th>
                <th>{t("Email", "E-posta")}</th>
                <th>{t("Role", "Rol")}</th>
                <th>{t("Permissions", "Yetkiler")}</th>
                <th>{t("Status", "Durum")}</th>
                <th>{t("Actions", "İşlemler")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((u) => {
                const isSelf =
                  u.username.toLowerCase() === currentUsername.toLowerCase();
                return (
                  <tr key={u.id}>
                    <td
                      className="admin-card-lead"
                      data-label={t("User", "Kullanıcı")}
                    >
                      <div style={{ fontWeight: 700 }}>
                        {u.full_name || u.username}
                        {isSelf && (
                          <span
                            className="badge badge-accent mono"
                            style={{ marginLeft: "8px", fontSize: "10.5px" }}
                          >
                            {t("YOU", "SİZ")}
                          </span>
                        )}
                      </div>
                      <div className="muted mono" style={{ fontSize: "12px" }}>
                        @{u.username}
                      </div>
                    </td>
                    <td
                      className="mono"
                      data-label={t("Email", "E-posta")}
                      style={{ wordBreak: "break-all" }}
                    >
                      {u.email || "—"}
                    </td>
                    <td data-label={t("Role", "Rol")}>
                      <span
                        className={`badge ${
                          u.role === "super_admin" ? "badge-accent" : ""
                        }`}
                      >
                        <Shield size={11} />
                        <span>
                          {u.role === "super_admin"
                            ? t("Super Admin", "Süper Admin")
                            : t("Editor", "Yetkili Kullanıcı")}
                        </span>
                      </span>
                    </td>
                    <td
                      className="mono"
                      data-label={t("Permissions", "Yetkiler")}
                    >
                      {u.role === "super_admin"
                        ? t("Full Access", "Tam Yetki")
                        : t(
                            `${u.permissions.length} pages`,
                            `${u.permissions.length} sayfa`
                          )}
                    </td>
                    <td data-label={t("Status", "Durum")}>
                      <span
                        className={`badge ${u.is_active ? "badge-accent" : ""}`}
                      >
                        {u.is_active
                          ? t("Active", "Aktif")
                          : t("Disabled", "Pasif")}
                      </span>
                    </td>
                    <td data-label={t("Actions", "İşlemler")}>
                      <div className="admin-inline-row" style={{ gap: "6px" }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => openEditModal(u)}
                        >
                          <Pencil size={12} />
                          <span>{t("Edit / Rights", "Düzenle")}</span>
                        </button>
                        {u.email && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            disabled={sendingPassId === u.id}
                            onClick={() => handleSendPasswordReset(u)}
                            title={t(
                              "Generate new password and email user",
                              "Yeni şifre oluştur ve e-posta gönder"
                            )}
                          >
                            <KeyRound size={12} />
                            <span>
                              {sendingPassId === u.id
                                ? t("Sending...", "Gönderiliyor...")
                                : t("Send Password", "Şifre Gönder")}
                            </span>
                          </button>
                        )}
                        {!isSelf && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => {
                              setDeleteTarget(u);
                              delDialogRef.current?.showModal();
                            }}
                            aria-label={t("Delete user", "Kullanıcıyı sil")}
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit User & Permission Tree Dialog */}
      <dialog ref={dialogRef} className="admin-dialog">
        <form onSubmit={handleSave}>
          <div className="admin-dialog-head">
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <Users size={16} style={{ color: "var(--accent)" }} />
              <strong>
                {editing
                  ? t(
                      `Edit User: ${editing.full_name || editing.username}`,
                      `Kullanıcıyı Düzenle: ${editing.full_name || editing.username}`
                    )
                  : t("Create New User & Assign Permissions", "Yeni Kullanıcı & Yetki Tanımla")}
              </strong>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => dialogRef.current?.close()}
              aria-label={t("Close", "Kapat")}
            >
              <X size={15} />
            </button>
          </div>

          <div className="admin-dialog-body">
            {errorMsg && (
              <div className="callout-note" style={{ borderColor: "var(--danger)" }}>
                {errorMsg}
              </div>
            )}

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Full Name *", "Ad Soyad *")}
                </label>
                <input
                  className="input"
                  required
                  placeholder={t("e.g. Dr. Ahmet Yılmaz", "Örn. Dr. Ahmet Yılmaz")}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label">
                  {t("Email Address *", "E-posta Adresi *")}
                </label>
                <input
                  className="input"
                  type="email"
                  required={!editing}
                  placeholder="ornek@origemus.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t(
                    "Username (optional on create)",
                    "Kullanıcı Adı (boş bırakılırsa e-postadan üretilir)"
                  )}
                </label>
                <input
                  className="input"
                  disabled={Boolean(editing)}
                  placeholder="ahmet.yilmaz"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label className="field-label">{t("Role", "Yetki Rolü")}</label>
                <select
                  className="select"
                  value={role}
                  disabled={
                    editing?.username.toLowerCase() ===
                    currentUsername.toLowerCase()
                  }
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                >
                  <option value="editor">
                    {t("Scoped Editor (Custom Permission Tree)", "Yetkili Kullanıcı (Seçili Sayfalar)")}
                  </option>
                  <option value="super_admin">
                    {t("Super Admin (Full Access + Users)", "Süper Admin (Tam Yetki + Kullanıcı Yönetimi)")}
                  </option>
                </select>
              </div>
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                cursor: "pointer",
                fontSize: "13.5px",
              }}
            >
              <input
                type="checkbox"
                checked={isActive}
                disabled={
                  editing?.username.toLowerCase() ===
                  currentUsername.toLowerCase()
                }
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <UserCheck size={14} />
              <span>
                {t("Account is active (can sign in)", "Hesap aktif (giriş yapabilir)")}
              </span>
            </label>

            {!editing && (
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                  fontSize: "13.5px",
                }}
              >
                <input
                  type="checkbox"
                  checked={sendEmailOnCreate}
                  onChange={(e) => setSendEmailOnCreate(e.target.checked)}
                />
                <Mail size={14} />
                <span>
                  {t(
                    "Generate temporary password and email it immediately",
                    "Otomatik şifre üret ve oluşturduktan hemen sonra e-posta ile gönder"
                  )}
                </span>
              </label>
            )}

            {/* Permission Tree */}
            <div className="sci-card" style={{ background: "var(--bg-base)", gap: "12px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "8px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <span className="sci-code">
                    {t("PERMISSION TREE", "YETKİ AĞACI")}
                  </span>
                  <p className="muted" style={{ fontSize: "12.5px", marginTop: "2px" }}>
                    {role === "super_admin"
                      ? t(
                          "Super Admins automatically have access to every admin page and user management.",
                          "Süper Admin kullanıcılar tüm yönetim sayfalarına ve kullanıcı yönetimine tam erişime sahiptir."
                        )
                      : t(
                          "Tick the pages this user will see in the left sidebar and be allowed to manage.",
                          "Kullanıcının sol menüde göreceği ve yönetebileceği sayfaları işaretleyin."
                        )}
                  </p>
                </div>
                {role !== "super_admin" && (
                  <div className="admin-inline-row" style={{ gap: "6px" }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setPermissions([...ALL_ASSIGNABLE_TABS])}
                    >
                      <CheckSquare size={12} />
                      <span>{t("Select All", "Tümünü Seç")}</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setPermissions([])}
                    >
                      <Square size={12} />
                      <span>{t("Clear", "Temizle")}</span>
                    </button>
                  </div>
                )}
              </div>

              {role !== "super_admin" && (
                <div className="perm-tree-grid">
                  {PERMISSION_TREE.map((group) => {
                    const groupIds = group.items.map((i) => i.id);
                    const checkedCount = groupIds.filter((id) =>
                      permissions.includes(id)
                    ).length;
                    const allChecked = checkedCount === groupIds.length;

                    return (
                      <div key={group.id} className="perm-tree-group">
                        <div className="perm-tree-group-head">
                          <label className="perm-tree-group-toggle">
                            <input
                              type="checkbox"
                              checked={allChecked}
                              onChange={() => toggleGroup(groupIds)}
                            />
                            <strong>{t(group.label_en, group.label_tr)}</strong>
                          </label>
                          <span className="mono muted" style={{ fontSize: "11px" }}>
                            {checkedCount}/{groupIds.length}
                          </span>
                        </div>

                        <div className="perm-tree-items">
                          {group.items.map((item) => (
                            <label key={item.id} className="perm-tree-item">
                              <input
                                type="checkbox"
                                checked={permissions.includes(item.id)}
                                onChange={() => togglePermission(item.id)}
                              />
                              <div>
                                <div className="perm-tree-item-title">
                                  {t(item.label_en, item.label_tr)}
                                </div>
                                <div className="perm-tree-item-desc muted">
                                  {t(item.desc_en, item.desc_tr)}
                                </div>
                              </div>
                            </label>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="admin-dialog-foot">
            {editing && editing.email && (
              <button
                type="button"
                className="btn btn-sm"
                disabled={sendingPassId === editing.id || saving}
                onClick={() => handleSendPasswordReset(editing)}
                style={{ marginInlineEnd: "auto" }}
              >
                <KeyRound size={13} />
                <span>
                  {sendingPassId === editing.id
                    ? t("Sending...", "Gönderiliyor...")
                    : t("Send Password Reset Email", "Şifre Sıfırlama Maili Gönder")}
                </span>
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => dialogRef.current?.close()}
            >
              {t("Cancel", "İptal")}
            </button>
            <button
              type="submit"
              className="btn btn-sm btn-primary"
              disabled={saving}
            >
              <Save size={13} />
              <span>
                {saving
                  ? t("Saving...", "Kaydediliyor...")
                  : editing
                  ? t("Save Permissions", "Yetkileri Kaydet")
                  : sendEmailOnCreate
                  ? t("Create & Send Password", "Oluştur & Şifre Gönder")
                  : t("Create User", "Kullanıcı Oluştur")}
              </span>
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog ref={delDialogRef} className="admin-dialog" style={{ maxWidth: "420px" }}>
        <div className="admin-dialog-head">
          <strong>{t("Delete User", "Kullanıcıyı Sil")}</strong>
          <button
            type="button"
            className="icon-btn"
            onClick={() => delDialogRef.current?.close()}
          >
            <X size={15} />
          </button>
        </div>
        <div className="admin-dialog-body">
          <p style={{ margin: 0 }}>
            {t(
              `Are you sure you want to delete "${deleteTarget?.full_name || deleteTarget?.username}"? They will immediately lose admin access.`,
              `"${deleteTarget?.full_name || deleteTarget?.username}" kullanıcısını silmek istediğinize emin misiniz? Panel erişimi anında sonlandırılır.`
            )}
          </p>
        </div>
        <div className="admin-dialog-foot">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => delDialogRef.current?.close()}
          >
            {t("Cancel", "İptal")}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            onClick={handleDelete}
          >
            <Trash2 size={13} />
            <span>{t("Delete", "Sil")}</span>
          </button>
        </div>
      </dialog>
    </div>
  );
}
