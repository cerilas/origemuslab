"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCode2,
  FolderArchive,
  GraduationCap,
  Pencil,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import {
  SUGGESTED_COURSE_CATEGORIES,
  type CoursePackageFileMeta,
  type CoursePackageItem,
  type CourseValidationReport,
} from "@/lib/types";

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function cleanSlugPreview(raw: string): string {
  return (raw || "")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/İ/g, "i")
    .replace(/I/g, "i")
    .replace(/ı/g, "i")
    .toLowerCase()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uploadFormDataWithProgress(
  url: string,
  method: "POST" | "PUT",
  formData: FormData,
  onProgress: (pct: number) => void
): Promise<{ ok: boolean; status: number; data: Record<string, unknown> }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.upload.onprogress = (evt) => {
      if (evt.lengthComputable && evt.total > 0) {
        onProgress(Math.min(99, Math.round((evt.loaded / evt.total) * 100)));
      }
    };
    xhr.onload = () => {
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(xhr.responseText || "{}");
      } catch {
        parsed = {};
      }
      resolve({
        ok: xhr.status >= 200 && xhr.status < 300,
        status: xhr.status,
        data: parsed,
      });
    };
    xhr.onerror = () => reject(new Error("Network error"));
    xhr.send(formData);
  });
}

export function CoursesManager({
  onMutate,
  onCountChange,
}: {
  onMutate?: () => void;
  onCountChange?: (count: number) => void;
}) {
  const { t } = useLang();
  const [courses, setCourses] = useState<CoursePackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [lastReportCourse, setLastReportCourse] =
    useState<CoursePackageItem | null>(null);

  // Create / Edit Course Package Modal State
  const formDialogRef = useRef<HTMLDialogElement>(null);
  const [editingCourse, setEditingCourse] = useState<CoursePackageItem | null>(
    null
  );
  const [slugInput, setSlugInput] = useState("");
  const [courseCodeInput, setCourseCodeInput] = useState("");
  const [categoryInput, setCategoryInput] = useState("Courses");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [titleEnInput, setTitleEnInput] = useState("");
  const [titleTrInput, setTitleTrInput] = useState("");
  const [descEnInput, setDescEnInput] = useState("");
  const [descTrInput, setDescTrInput] = useState("");
  const [termEnInput, setTermEnInput] = useState("");
  const [termTrInput, setTermTrInput] = useState("");
  const [coverImageInput, setCoverImageInput] = useState("");
  const [uploadingCover, setUploadingCover] = useState(false);
  const [sortOrderInput, setSortOrderInput] = useState(0);
  const [isPublishedInput, setIsPublishedInput] = useState(true);
  const [isListedInput, setIsListedInput] = useState(true);
  const [membersOnlyInput, setMembersOnlyInput] = useState(false);
  const [selectedZipFile, setSelectedZipFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [reorderingId, setReorderingId] = useState<number | null>(null);
  const [uploadPct, setUploadPct] = useState(0);
  const [formError, setFormError] = useState("");

  // Package Files Explorer & In-Browser Code Editor Modal State
  const filesDialogRef = useRef<HTMLDialogElement>(null);
  const [filesCourse, setFilesCourse] = useState<CoursePackageItem | null>(null);
  const [packageFiles, setPackageFiles] = useState<CoursePackageFileMeta[]>([]);
  const [fileSearch, setFileSearch] = useState("");
  const [editingFilePath, setEditingFilePath] = useState<string | null>(null);
  const [editingFileContent, setEditingFileContent] = useState("");
  const [loadingFileContent, setLoadingFileContent] = useState(false);
  const [savingFileContent, setSavingFileContent] = useState(false);
  const [fileStatus, setFileStatus] = useState("");
  const [singleUploadFolder, setSingleUploadFolder] = useState("");

  // Delete Confirmation Modal State
  const delDialogRef = useRef<HTMLDialogElement>(null);
  const [deleteTarget, setDeleteTarget] = useState<CoursePackageItem | null>(
    null
  );

  const loadCourses = async () => {
    try {
      const res = await fetch("/api/admin/courses");
      if (res.ok) {
        const data = (await res.json()) as { items: CoursePackageItem[] };
        setCourses(data.items);
        onCountChange?.(data.items.length);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/courses")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items: CoursePackageItem[] } | null) => {
        if (active && data?.items) {
          setCourses(data.items);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const openCreateModal = () => {
    setEditingCourse(null);
    setSlugInput("");
    setCourseCodeInput("");
    setCategoryInput("Courses");
    setTitleEnInput("");
    setTitleTrInput("");
    setDescEnInput("");
    setDescTrInput("");
    setTermEnInput("");
    setTermTrInput("");
    setCoverImageInput("/img/visuals/cover-training.jpg");
    setSortOrderInput(courses.length + 1);
    setIsPublishedInput(true);
    setIsListedInput(true);
    setMembersOnlyInput(false);
    setSelectedZipFile(null);
    setFormError("");
    setUploadPct(0);
    formDialogRef.current?.showModal();
  };

  const handleMoveCourse = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= courses.length || reorderingId !== null) {
      return;
    }
    const next = [...courses];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);

    const normalized = next.map((item, i) => ({ ...item, sort_order: i }));
    const previous = courses;
    setCourses(normalized);
    setReorderingId(moved.id);

    try {
      const changed = normalized.filter(
        (item, i) => previous[i]?.id !== item.id || previous[i]?.sort_order !== i
      );
      const responses = await Promise.all(
        changed.map((item) =>
          fetch(`/api/admin/courses/${item.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sort_order: item.sort_order }),
          })
        )
      );
      if (responses.some((r) => !r.ok)) {
        setCourses(previous);
      } else {
        onMutate?.();
      }
    } catch {
      setCourses(previous);
    } finally {
      setReorderingId(null);
    }
  };

  const openEditModal = (course: CoursePackageItem) => {
    setEditingCourse(course);
    setSlugInput(course.slug);
    setCourseCodeInput(course.course_code);
    setCategoryInput(course.category || "Courses");
    setTitleEnInput(course.title_en);
    setTitleTrInput(course.title_tr);
    setDescEnInput(course.description_en);
    setDescTrInput(course.description_tr);
    setTermEnInput(course.term_en);
    setTermTrInput(course.term_tr);
    setCoverImageInput(course.cover_image || "");
    setSortOrderInput(course.sort_order);
    setIsPublishedInput(course.is_published);
    setIsListedInput(course.is_listed);
    setMembersOnlyInput(Boolean(course.members_only));
    setSelectedZipFile(null);
    setFormError("");
    setUploadPct(0);
    formDialogRef.current?.showModal();
  };

  const closeFormModal = () => {
    formDialogRef.current?.close();
    setEditingCourse(null);
    setSelectedZipFile(null);
    setFormError("");
  };

  const handleZipPicked = (file: File | null) => {
    setSelectedZipFile(file);
    if (!file) return;
    const baseName = file.name.replace(/\.zip$/i, "");
    const codeMatch = baseName.match(/^([A-Za-z]{2,5}\s*\d{2,4})/);
    if (!slugInput.trim()) {
      const autoSlug = codeMatch
        ? cleanSlugPreview(codeMatch[1].replace(/\s+/g, ""))
        : cleanSlugPreview(baseName.split(/[_\s-]+/).slice(0, 2).join("-"));
      if (autoSlug) setSlugInput(autoSlug);
    }
    if (!courseCodeInput.trim() && codeMatch) {
      setCourseCodeInput(codeMatch[1].replace(/\s+/g, "").toUpperCase());
    }
  };

  const handleSubmitCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const normalizedSlug = cleanSlugPreview(slugInput);
    if (!normalizedSlug) {
      setFormError(
        t(
          "Please enter a valid URL path (e.g. ie275).",
          "Lütfen açılmasını istediğiniz alt URL adresini girin (örn. ie275)."
        )
      );
      return;
    }
    if (!editingCourse && !selectedZipFile) {
      setFormError(
        t(
          "Please select the HTML course ZIP package.",
          "Lütfen dersin HTML/CSS/JS dosyalarını içeren ZIP paketini seçin."
        )
      );
      return;
    }

    setUploading(true);
    setUploadPct(5);
    try {
      const fd = new FormData();
      fd.append("slug", normalizedSlug);
      fd.append("course_code", courseCodeInput.trim());
      fd.append("category", categoryInput.trim() || "Courses");
      fd.append("title_en", titleEnInput.trim());
      fd.append("title_tr", titleTrInput.trim());
      fd.append("description_en", descEnInput.trim());
      fd.append("description_tr", descTrInput.trim());
      fd.append("term_en", termEnInput.trim());
      fd.append("term_tr", termTrInput.trim());
      fd.append("cover_image", coverImageInput.trim());
      fd.append("sort_order", String(sortOrderInput));
      fd.append("is_published", isPublishedInput ? "true" : "false");
      fd.append("is_listed", isListedInput ? "true" : "false");
      fd.append("members_only", membersOnlyInput ? "true" : "false");
      if (selectedZipFile) {
        fd.append("file", selectedZipFile);
      }

      const url = editingCourse
        ? `/api/admin/courses/${editingCourse.id}`
        : "/api/admin/courses";
      const method = editingCourse ? "PUT" : "POST";

      const result = await uploadFormDataWithProgress(
        url,
        method,
        fd,
        (pct) => setUploadPct(pct)
      );

      if (result.ok && result.data.item) {
        const saved = result.data.item as CoursePackageItem;
        setUploadPct(100);
        setLastReportCourse(saved);
        closeFormModal();
        await loadCourses();
        onMutate?.();
      } else {
        setFormError(
          String(
            result.data.error ||
              t(
                "Could not verify and save course package.",
                "Ders paketi doğrulanamadı veya kaydedilemedi."
              )
          )
        );
      }
    } catch {
      setFormError(
        t(
          "Network error while uploading ZIP package.",
          "ZIP paketi yüklenirken ağ hatası oluştu."
        )
      );
    } finally {
      setUploading(false);
    }
  };

  const openFilesModal = async (course: CoursePackageItem) => {
    setFilesCourse(course);
    setPackageFiles([]);
    setFileSearch("");
    setEditingFilePath(null);
    setEditingFileContent("");
    setFileStatus("");
    setSingleUploadFolder("");
    filesDialogRef.current?.showModal();

    const res = await fetch(`/api/admin/courses/${course.id}/files`);
    if (res.ok) {
      const data = (await res.json()) as { files: CoursePackageFileMeta[] };
      setPackageFiles(data.files);
    }
  };

  const openTextFileEditor = async (filePath: string) => {
    if (!filesCourse) return;
    setLoadingFileContent(true);
    setFileStatus("");
    try {
      const res = await fetch(
        `/api/admin/courses/${filesCourse.id}/files?path=${encodeURIComponent(
          filePath
        )}`
      );
      if (res.ok) {
        const data = (await res.json()) as { content: string };
        setEditingFilePath(filePath);
        setEditingFileContent(data.content);
      } else {
        setFileStatus(
          t("File could not be read.", "Dosya içeriği okunamadı.")
        );
      }
    } finally {
      setLoadingFileContent(false);
    }
  };

  const handleSaveTextFile = async () => {
    if (!filesCourse || !editingFilePath) return;
    setSavingFileContent(true);
    setFileStatus("");
    try {
      const res = await fetch(`/api/admin/courses/${filesCourse.id}/files`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_path: editingFilePath,
          content: editingFileContent,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { item: CoursePackageItem };
        setFilesCourse(data.item);
        const listRes = await fetch(
          `/api/admin/courses/${filesCourse.id}/files`
        );
        if (listRes.ok) {
          const listData = (await listRes.json()) as {
            files: CoursePackageFileMeta[];
          };
          setPackageFiles(listData.files);
        }
        await loadCourses();
        onMutate?.();
        setFileStatus(
          t(
            `Saved "${editingFilePath}" live.`,
            `"${editingFilePath}" kaydedildi ve canlıda güncellendi.`
          )
        );
      } else {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        setFileStatus(
          err.error || t("Failed to save file.", "Dosya kaydedilemedi.")
        );
      }
    } finally {
      setSavingFileContent(false);
    }
  };

  const handleSingleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !filesCourse) return;
    setFileStatus("");
    const prefix = singleUploadFolder
      .trim()
      .replace(/^\/+|\/+$/g, "");
    const targetPath = prefix ? `${prefix}/${file.name}` : file.name;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("file_path", targetPath);

    const res = await fetch(`/api/admin/courses/${filesCourse.id}/files`, {
      method: "POST",
    }).catch(() => null);
    void res;

    const putRes = await fetch(`/api/admin/courses/${filesCourse.id}/files`, {
      method: "PUT",
      body: fd,
    });
    if (putRes.ok) {
      const data = (await putRes.json()) as { item: CoursePackageItem };
      setFilesCourse(data.item);
      const listRes = await fetch(
        `/api/admin/courses/${filesCourse.id}/files`
      );
      if (listRes.ok) {
        const listData = (await listRes.json()) as {
          files: CoursePackageFileMeta[];
        };
        setPackageFiles(listData.files);
      }
      await loadCourses();
      onMutate?.();
      setFileStatus(
        t(
          `Uploaded "${targetPath}" to package.`,
          `"${targetPath}" pakete eklendi/güncellendi.`
        )
      );
    }
    e.target.value = "";
  };

  const handleDeleteSingleFile = async (filePath: string) => {
    if (!filesCourse) return;
    const res = await fetch(
      `/api/admin/courses/${filesCourse.id}/files?path=${encodeURIComponent(
        filePath
      )}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      const data = (await res.json()) as { item: CoursePackageItem };
      setFilesCourse(data.item);
      if (editingFilePath === filePath) {
        setEditingFilePath(null);
        setEditingFileContent("");
      }
      setPackageFiles((prev) => prev.filter((f) => f.file_path !== filePath));
      await loadCourses();
      onMutate?.();
      setFileStatus(
        t(`Removed "${filePath}".`, `"${filePath}" paketten kaldırıldı.`)
      );
    } else {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      setFileStatus(err.error || "Silinemedi.");
    }
  };

  const handleCopyUrl = (course: CoursePackageItem) => {
    if (typeof window === "undefined") return;
    const fullUrl = `${window.location.origin}/${course.slug}`;
    navigator.clipboard?.writeText(fullUrl).catch(() => {});
    setCopiedId(course.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === course.id ? null : prev));
    }, 2000);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await fetch(`/api/admin/courses/${deleteTarget.id}`, {
      method: "DELETE",
    });
    if (lastReportCourse?.id === deleteTarget.id) {
      setLastReportCourse(null);
    }
    delDialogRef.current?.close();
    setDeleteTarget(null);
    await loadCourses();
    onMutate?.();
  };

  const filteredFiles = useMemo(() => {
    const q = fileSearch.toLowerCase().trim();
    if (!q) return packageFiles;
    return packageFiles.filter((f) =>
      f.file_path.toLowerCase().includes(q)
    );
  }, [packageFiles, fileSearch]);

  const renderValidationChecks = (report: CourseValidationReport) => {
    if (!report?.checks?.length) return null;
    return (
      <div style={{ display: "grid", gap: "6px", marginTop: "8px" }}>
        {report.checks.map((chk) => (
          <div
            key={chk.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "8px",
              fontSize: "12.5px",
            }}
          >
            {chk.ok ? (
              <CheckCircle2
                size={15}
                style={{
                  color: "var(--success)",
                  flexShrink: 0,
                  marginTop: "2px",
                }}
                aria-hidden="true"
              />
            ) : (
              <AlertTriangle
                size={15}
                style={{
                  color: "var(--warning)",
                  flexShrink: 0,
                  marginTop: "2px",
                }}
                aria-hidden="true"
              />
            )}
            <div>
              <strong>{t(chk.label_en, chk.label_tr)}:</strong>{" "}
              <span className="muted">{t(chk.detail_en, chk.detail_tr)}</span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const previewSlug = cleanSlugPreview(slugInput) || "ie275";

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <span className="sci-code">
            {t(
              "INTERACTIVE COURSE SITES & HTML PACKAGES",
              "DERS İÇERİKLERİ & HTML ZIP PAKETLERİ"
            )}
          </span>
          <h2 className="section-title mt-1">
            {t(
              "Courses & Subfolder HTML Packages",
              "Dersler & HTML Paket Yönetimi"
            )}
          </h2>
          <p className="muted" style={{ fontSize: "13.5px", marginTop: "4px" }}>
            {t(
              "Upload an AI-generated HTML/CSS/JS ZIP package and assign any URL subfolder (such as /ie275). The system validates the package and publishes it live for students.",
              "Yapay zekâ ile hazırladığınız HTML/CSS/JS ders sitesini ZIP olarak yükleyin ve açılmasını istediğiniz alt adresi (örn. /ie275) girin. Sistem paketi otomatik kontrol edip canlıya alır; öğrenciler yüklediğiniz sitede özgürce gezinebilir."
            )}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={openCreateModal}
        >
          <Plus size={14} aria-hidden="true" />
          <span>
            {t("Add Course / Upload ZIP", "Yeni Ders & ZIP Paketi Ekle")}
          </span>
        </button>
      </div>

      {/* Latest Verification Banner after Upload */}
      {lastReportCourse && (
        <div
          className="sci-card"
          style={{
            borderColor: "var(--accent)",
            background:
              "color-mix(in srgb, var(--accent-soft) 45%, var(--bg-surface))",
          }}
        >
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
              <CheckCircle2
                size={18}
                style={{ color: "var(--success)", flexShrink: 0 }}
                aria-hidden="true"
              />
              <strong>
                {lastReportCourse.is_published
                  ? t(
                      `Verified & Live at /${lastReportCourse.slug}`,
                      `Kontroller Tamamlandı — Site Canlıda: /${lastReportCourse.slug}`
                    )
                  : t(
                      `Verified & Saved as Draft (/${lastReportCourse.slug})`,
                      `Kontroller Tamamlandı — Taslak Olarak Kaydedildi (/${lastReportCourse.slug})`
                    )}
              </strong>
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
              <a
                href={`/${lastReportCourse.slug}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm btn-primary"
              >
                <span>{t("Open Live Site", "Canlı Siteyi Aç")}</span>
                <ExternalLink size={13} aria-hidden="true" />
              </a>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setLastReportCourse(null)}
                aria-label={t("Dismiss", "Kapat")}
              >
                <X size={14} />
              </button>
            </div>
          </div>
          {renderValidationChecks(lastReportCourse.validation_report)}
        </div>
      )}

      {/* Courses List */}
      {loading ? (
        <div className="callout-note">
          {t("Loading course packages...", "Ders paketleri yükleniyor...")}
        </div>
      ) : courses.length === 0 ? (
        <div
          className="sci-card"
          style={{
            textAlign: "center",
            padding: "36px 24px",
            alignItems: "center",
          }}
        >
          <GraduationCap
            size={32}
            style={{ color: "var(--accent)" }}
            aria-hidden="true"
          />
          <h3>
            {t(
              "No Course HTML Packages Uploaded Yet",
              "Henüz Eklenmiş Ders HTML Paketi Yok"
            )}
          </h3>
          <p style={{ maxWidth: "520px" }}>
            {t(
              "Click the button below, enter a URL path like /ie275, and select your course ZIP archive. All HTML pages, interactive labs, JS/CSS files, and PDF slides inside the ZIP will immediately go live.",
              "Aşağıdaki butona tıklayın, /ie275 gibi bir URL adresi belirleyin ve hazırladığınız ZIP dosyasını seçin. ZIP içindeki ana sayfa, etkileşimli laboratuvarlar, JS/CSS kodları ve PDF slaytların tamamı kontrol edilip anında yayına alınır."
            )}
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={openCreateModal}
          >
            <Upload size={15} aria-hidden="true" />
            <span>
              {t("Upload First Course ZIP", "İlk Ders ZIP Paketini Yükle")}
            </span>
          </button>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "14px" }}>
          {(() => {
            const adminCategories = Array.from(
              new Set(courses.map((c) => (c.category || "Courses").trim() || "Courses"))
            );
            if (adminCategories.length <= 1) return null;
            return (
              <div className="chip-nav" style={{ marginTop: 0 }}>
                <button
                  type="button"
                  className={`chip ${categoryFilter === "all" ? "is-active" : ""}`}
                  onClick={() => setCategoryFilter("all")}
                >
                  <span>{t("All Categories", "Tüm Kategoriler")} ({courses.length})</span>
                </button>
                {adminCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`chip ${categoryFilter === cat ? "is-active" : ""}`}
                    onClick={() =>
                      setCategoryFilter((prev) => (prev === cat ? "all" : cat))
                    }
                  >
                    <span>
                      {cat} ({courses.filter((c) => (c.category || "Courses") === cat).length})
                    </span>
                  </button>
                ))}
              </div>
            );
          })()}

          {courses
            .filter(
              (c) =>
                categoryFilter === "all" ||
                (c.category || "Courses") === categoryFilter
            )
            .map((course, idx) => (
            <article key={course.id} className="sci-card">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "14px",
                    minWidth: 0,
                  }}
                >
                  {course.cover_image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={course.cover_image}
                      alt=""
                      style={{
                        width: "88px",
                        height: "58px",
                        objectFit: "cover",
                        borderRadius: "6px",
                        border: "1px solid var(--border-subtle)",
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ display: "grid", gap: "6px", minWidth: 0 }}>
                  <div className="meta-row">
                    <span className="badge mono" title={t("Display Order", "Sitede Görünme Sırası")}>
                      #{idx + 1}
                    </span>
                    <span
                      className={`badge ${
                        course.is_published ? "badge-accent" : ""
                      }`}
                    >
                      {course.is_published
                        ? t("● LIVE ON SITE", "● CANLIDA YAYINDA")
                        : t("○ DRAFT (HIDDEN)", "○ TASLAK (GİZLİ)")}
                    </span>
                    {course.course_code && (
                      <span className="badge mono">{course.course_code}</span>
                    )}
                    <span className="badge">{course.category || "Courses"}</span>
                    {course.members_only && (
                      <span className="badge badge-accent mono">
                        {t("MEMBERS ONLY", "ÜYELERE ÖZEL")}
                      </span>
                    )}
                    {(course.term_en || course.term_tr) && (
                      <span className="badge">
                        {t(
                          course.term_en || course.term_tr,
                          course.term_tr || course.term_en
                        )}
                      </span>
                    )}
                    <span className="badge mono">
                      {course.file_count} {t("files", "dosya")} ·{" "}
                      {formatBytes(course.total_bytes)}
                    </span>
                  </div>

                  <h3 style={{ margin: 0 }}>
                    {t(course.title_en, course.title_tr)}
                  </h3>

                  {(course.description_en || course.description_tr) && (
                    <p style={{ margin: 0, fontSize: "13.5px" }}>
                      {t(course.description_en, course.description_tr)}
                    </p>
                  )}

                  {/* Clickable URL Row */}
                  <div className="meta-row" style={{ marginTop: "4px" }}>
                    <a
                      href={`/${course.slug}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="badge badge-accent mono"
                      style={{
                        fontSize: "12.5px",
                        padding: "5px 10px",
                        textDecoration: "none",
                        fontWeight: 700,
                      }}
                    >
                      <span>/{course.slug}</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </a>

                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => handleCopyUrl(course)}
                    >
                      {copiedId === course.id ? (
                        <>
                          <Check size={12} aria-hidden="true" />
                          <span>{t("Copied!", "Kopyalandı!")}</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} aria-hidden="true" />
                          <span>{t("Copy Link", "Adresi Kopyala")}</span>
                        </>
                      )}
                    </button>

                    <span className="muted mono" style={{ fontSize: "11.5px" }}>
                      {t("Entry:", "Açılış:")} {course.entry_file}
                      {course.source_zip_name
                        ? ` · ${course.source_zip_name}`
                        : ""}
                    </span>
                  </div>
                </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    alignItems: "center",
                  }}
                >
                  <div className="admin-inline-row" style={{ gap: "4px" }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={idx === 0 || reorderingId !== null}
                      onClick={() => handleMoveCourse(idx, -1)}
                      aria-label={t("Move up", "Yukarı taşı")}
                      title={t("Move up", "Yukarı taşı")}
                    >
                      <ArrowUp size={13} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={
                        idx === courses.length - 1 || reorderingId !== null
                      }
                      onClick={() => handleMoveCourse(idx, 1)}
                      aria-label={t("Move down", "Aşağı taşı")}
                      title={t("Move down", "Aşağı taşı")}
                    >
                      <ArrowDown size={13} aria-hidden="true" />
                    </button>
                  </div>

                  <a
                    href={`/${course.slug}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-sm btn-primary"
                  >
                    <span>{t("Open Site", "Siteyi Aç")}</span>
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => openFilesModal(course)}
                  >
                    <FileCode2 size={13} aria-hidden="true" />
                    <span>
                      {t("Edit HTML / Files", "İçerik & Dosya Düzenle")}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => openEditModal(course)}
                  >
                    <Pencil size={13} aria-hidden="true" />
                    <span>
                      {t("Settings & Re-upload ZIP", "Ayarlar / Yeni ZIP")}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                      setDeleteTarget(course);
                      delDialogRef.current?.showModal();
                    }}
                    aria-label={t("Delete course", "Dersi sil")}
                  >
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Collapsible Verification Report */}
              <details style={{ marginTop: "6px" }}>
                <summary
                  style={{
                    cursor: "pointer",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    color: "var(--text-secondary)",
                  }}
                >
                  {t(
                    `Package Health & Verification Report (${
                      course.validation_report?.counts?.htmlFiles || 1
                    } HTML, ${
                      course.validation_report?.counts?.scriptAndStyleFiles || 0
                    } JS/CSS, ${
                      course.validation_report?.counts?.pdfAndDocFiles || 0
                    } PDF/Docs)`,
                    `Paket Kontrol & Doğrulama Raporu (${
                      course.validation_report?.counts?.htmlFiles || 1
                    } HTML sayfa, ${
                      course.validation_report?.counts?.scriptAndStyleFiles || 0
                    } JS/CSS, ${
                      course.validation_report?.counts?.pdfAndDocFiles || 0
                    } PDF/Doküman)`
                  )}
                </summary>
                {renderValidationChecks(course.validation_report)}
              </details>
            </article>
          ))}
        </div>
      )}

      {/* Modal 1: Add / Edit Course & Upload ZIP */}
      <dialog
        ref={formDialogRef}
        className="admin-dialog"
        aria-labelledby="course-dlg-title"
      >
        <form onSubmit={handleSubmitCourse}>
          <div className="admin-dialog-head">
            <h3 id="course-dlg-title" className="section-title">
              {editingCourse
                ? t(
                    `Edit Course Package (/${editingCourse.slug})`,
                    `Ders Paketini Düzenle (/${editingCourse.slug})`
                  )
                : t(
                    "New Course & HTML ZIP Package",
                    "Yeni Ders & HTML ZIP Paketi Ekle"
                  )}
            </h3>
            <button
              type="button"
              className="icon-btn"
              onClick={closeFormModal}
              aria-label={t("Close", "Kapat")}
            >
              <X size={16} />
            </button>
          </div>

          <div className="admin-dialog-body">
            {formError && (
              <div
                className="callout-note"
                style={{ borderColor: "var(--danger)", margin: 0 }}
              >
                {formError}
              </div>
            )}

            {/* Step 1: Subfolder URL & Course Code */}
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t(
                    "1 · Subfolder URL Path (e.g. ie275)",
                    "1 · Açılacak Alt URL Adresi (örn. ie275)"
                  )}
                </label>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span
                    className="mono muted"
                    style={{ fontWeight: 700, fontSize: "15px" }}
                  >
                    /
                  </span>
                  <input
                    className="input mono"
                    value={slugInput}
                    placeholder="ie275"
                    required
                    onChange={(e) => setSlugInput(e.target.value)}
                  />
                </div>
                <span className="muted mono" style={{ fontSize: "11.5px" }}>
                  {t("Live URL:", "Canlı adres:")}{" "}
                  <strong>/{previewSlug}</strong>
                </span>
              </div>

              <div className="field-group">
                <label className="field-label">
                  {t("Course Code (e.g. IE275)", "Ders Kodu (örn. IE275)")}
                </label>
                <input
                  className="input mono"
                  value={courseCodeInput}
                  placeholder="IE275"
                  onChange={(e) => setCourseCodeInput(e.target.value)}
                />
              </div>
            </div>

            {/* Step 2: ZIP Package Dropzone */}
            <div className="field-group">
              <label className="field-label">
                {editingCourse
                  ? t(
                      "2 · Replace HTML ZIP Package (optional — leave empty to keep current files)",
                      "2 · Yeni HTML ZIP Paketi Yükle (opsiyonel — mevcut dosyaları korumak için boş bırakın)"
                    )
                  : t(
                      "2 · Upload AI-Generated HTML/CSS/JS ZIP Package (.zip)",
                      "2 · Hazırlanan HTML/CSS/JS Ders ZIP Paketini Seçin (.zip)"
                    )}
              </label>
              <label
                className="sci-card"
                style={{
                  cursor: "pointer",
                  borderStyle: "dashed",
                  borderColor: selectedZipFile
                    ? "var(--accent)"
                    : "var(--border-strong)",
                  background: "var(--bg-base)",
                  alignItems: "center",
                  textAlign: "center",
                  padding: "18px",
                }}
              >
                <FolderArchive
                  size={24}
                  style={{ color: "var(--accent)" }}
                  aria-hidden="true"
                />
                {selectedZipFile ? (
                  <div>
                    <strong style={{ display: "block" }}>
                      {selectedZipFile.name}
                    </strong>
                    <span className="muted mono" style={{ fontSize: "12px" }}>
                      {formatBytes(selectedZipFile.size)}
                    </span>
                  </div>
                ) : (
                  <div>
                    <strong style={{ display: "block", fontSize: "14px" }}>
                      {t(
                        "Click to select .zip file",
                        "Bilgisayarınızdan .zip paketini seçmek için tıklayın"
                      )}
                    </strong>
                    <span className="muted" style={{ fontSize: "12px" }}>
                      {t(
                        "Supports index.html, subfolders (assets, labs, slides, cases), JS, CSS, PDFs, and images.",
                        "index.html, alt klasörler (assets, labs, slides, cases), JS, CSS, PDF slaytlar ve görseller otomatik algılanır."
                      )}
                    </span>
                  </div>
                )}
                <input
                  type="file"
                  accept=".zip,application/zip,application/x-zip-compressed"
                  className="visually-hidden"
                  onChange={(e) =>
                    handleZipPicked(e.target.files?.[0] || null)
                  }
                />
              </label>
            </div>

            {uploading && (
              <div className="callout-note" style={{ margin: 0 }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "12.5px",
                    fontWeight: 700,
                    marginBottom: "6px",
                  }}
                >
                  <span>
                    {uploadPct < 99
                      ? t(
                          "Uploading ZIP package...",
                          "ZIP paketi yükleniyor..."
                        )
                      : t(
                          "Extracting & verifying HTML/assets...",
                          "Dosyalar açılıyor ve kontroller sağlanıyor..."
                        )}
                  </span>
                  <span className="mono">{uploadPct}%</span>
                </div>
                <div className="analytics-bar-track">
                  <div
                    className="analytics-bar-fill"
                    style={{ width: `${uploadPct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Category Selector (Suggested or Custom) */}
            {(() => {
              const allKnownCats = Array.from(
                new Set([
                  ...SUGGESTED_COURSE_CATEGORIES,
                  ...courses.map((c) => (c.category || "Courses").trim()).filter(Boolean),
                ])
              );
              const isKnown = allKnownCats.includes(categoryInput);
              return (
                <div className="grid-2">
                  <div className="field-group">
                    <label className="field-label">
                      {t("Category (suggested or custom)", "Kategori (önerilen veya özel)")}
                    </label>
                    <select
                      className="select"
                      value={isKnown ? categoryInput : "__custom__"}
                      onChange={(e) => {
                        if (e.target.value === "__custom__") {
                          setCategoryInput("");
                        } else {
                          setCategoryInput(e.target.value);
                        }
                      }}
                    >
                      {allKnownCats.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__custom__">
                        {t("+ Custom category...", "+ Özel kategori yaz...")}
                      </option>
                    </select>
                  </div>
                  <div className="field-group">
                    <label className="field-label">
                      {t("Category Name (editable)", "Kategori Adı (özel yazabilirsiniz)")}
                    </label>
                    <input
                      className="input"
                      placeholder={t("e.g. Courses, Workshops, IE275...", "Örn. Courses, Workshops, Seminerler...")}
                      value={categoryInput}
                      onChange={(e) => setCategoryInput(e.target.value)}
                    />
                  </div>
                </div>
              );
            })()}

            {/* Step 3: Titles & Descriptions (Auto-filled from <title> if left blank) */}
            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t(
                    "Course Title (TR — auto-detected from HTML if blank)",
                    "Ders Başlığı (TR — boşsa ZIP içinden otomatik alınır)"
                  )}
                </label>
                <input
                  className="input"
                  value={titleTrInput}
                  placeholder="IE275 · Sistem Düşüncesi ve Analizi"
                  onChange={(e) => setTitleTrInput(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t(
                    "Course Title (EN — auto-detected from HTML if blank)",
                    "Ders Başlığı (EN — boşsa ZIP içinden otomatik alınır)"
                  )}
                </label>
                <input
                  className="input"
                  value={titleEnInput}
                  placeholder="IE275 · Systems Thinking and Analysis"
                  onChange={(e) => setTitleEnInput(e.target.value)}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Semester / Term (TR, optional)", "Dönem (TR, opsiyonel)")}
                </label>
                <input
                  className="input"
                  value={termTrInput}
                  placeholder="2026 Bahar"
                  onChange={(e) => setTermTrInput(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Semester / Term (EN, optional)", "Dönem (EN, opsiyonel)")}
                </label>
                <input
                  className="input"
                  value={termEnInput}
                  placeholder="Spring 2026"
                  onChange={(e) => setTermEnInput(e.target.value)}
                />
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">
                {t(
                  "Cover Image URL / Upload (optional)",
                  "Kapak Görseli URL / Yükle (opsiyonel)"
                )}
              </label>
              {coverImageInput && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={coverImageInput}
                  alt="Course cover preview"
                  style={{
                    width: "180px",
                    height: "102px",
                    objectFit: "cover",
                    borderRadius: "6px",
                    border: "1px solid var(--border-subtle)",
                  }}
                />
              )}
              <div className="admin-inline-row">
                <input
                  type="text"
                  className="input"
                  value={coverImageInput}
                  placeholder="/uploads/... veya /img/visuals/cover-training.jpg"
                  onChange={(e) => setCoverImageInput(e.target.value)}
                />
                <label
                  className="btn btn-sm"
                  style={{ cursor: "pointer", flexShrink: 0 }}
                >
                  <Upload size={13} aria-hidden="true" />
                  <span>
                    {uploadingCover
                      ? t("Uploading...", "Yükleniyor...")
                      : t("Upload Image", "Görsel Yükle")}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="visually-hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingCover(true);
                      try {
                        const fd = new FormData();
                        fd.append("file", file);
                        const res = await fetch("/api/media", {
                          method: "POST",
                          body: fd,
                        });
                        if (res.ok) {
                          const data = (await res.json()) as { url: string };
                          setCoverImageInput(data.url);
                        }
                      } finally {
                        setUploadingCover(false);
                        e.target.value = "";
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid-2">
              <div className="field-group">
                <label className="field-label">
                  {t("Short Note (TR, optional)", "Kısa Açıklama (TR, opsiyonel)")}
                </label>
                <textarea
                  className="textarea"
                  style={{ minHeight: "72px" }}
                  value={descTrInput}
                  onChange={(e) => setDescTrInput(e.target.value)}
                />
              </div>
              <div className="field-group">
                <label className="field-label">
                  {t("Short Note (EN, optional)", "Kısa Açıklama (EN, opsiyonel)")}
                </label>
                <textarea
                  className="textarea"
                  style={{ minHeight: "72px" }}
                  value={descEnInput}
                  onChange={(e) => setDescEnInput(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: "grid", gap: "8px" }}>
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
                  checked={isPublishedInput}
                  onChange={(e) => setIsPublishedInput(e.target.checked)}
                />
                <span>
                  {t(
                    `Publish live at /${previewSlug} (students can access immediately)`,
                    `Siteyi /${previewSlug} adresinde canlı yayına al (öğrenciler hemen erişebilir)`
                  )}
                </span>
              </label>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={isListedInput}
                  onChange={(e) => setIsListedInput(e.target.checked)}
                />
                <span>
                  {t(
                    "Also list in the public /courses directory (uncheck for direct-link-only access)",
                    "Sitedeki /courses (Dersler) dizininde de listele (yalnızca linki bilenlerin girmesi için işareti kaldırın)"
                  )}
                </span>
              </label>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  cursor: "pointer",
                }}
              >
                <input
                  type="checkbox"
                  checked={membersOnlyInput}
                  onChange={(e) => setMembersOnlyInput(e.target.checked)}
                />
                <span>
                  {t(
                    "Restrict this package to signed-in site members only",
                    "Bu pakete yalnızca site üyeleri erişebilsin (Üye girişi zorunlu)"
                  )}
                </span>
              </label>

              <div className="field-group" style={{ maxWidth: "220px", marginTop: "4px" }}>
                <label className="field-label">
                  {t("Display Order (smaller = first)", "Sıralama Numarası (küçük olan üstte)")}
                </label>
                <input
                  type="number"
                  className="input"
                  value={sortOrderInput}
                  onChange={(e) => setSortOrderInput(Number(e.target.value) || 0)}
                />
              </div>
            </div>
          </div>

          <div className="admin-dialog-foot">
            <button
              type="button"
              className="btn"
              onClick={closeFormModal}
              disabled={uploading}
            >
              {t("Cancel", "İptal")}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={uploading}
            >
              <Save size={14} aria-hidden="true" />
              <span>
                {uploading
                  ? t("Verifying & Publishing...", "Doğrulanıyor & Yayınlanıyor...")
                  : editingCourse
                  ? t("Verify & Save Changes", "Kontrol Et & Kaydet")
                  : t("Verify & Publish Live", "Kontrol Et & Canlıya Al")}
              </span>
            </button>
          </div>
        </form>
      </dialog>

      {/* Modal 2: In-Browser Package File Explorer & HTML/CSS/JS Editor */}
      <dialog
        ref={filesDialogRef}
        className="admin-dialog"
        style={{ maxWidth: "min(95vw, 980px)" }}
        aria-labelledby="files-dlg-title"
      >
        <div className="admin-dialog-head">
          <div>
            <h3 id="files-dlg-title" className="section-title">
              {filesCourse
                ? t(
                    `Edit Package Files — /${filesCourse.slug}`,
                    `Paket Dosyalarını Düzenle — /${filesCourse.slug}`
                  )
                : ""}
            </h3>
            {filesCourse && (
              <span className="muted mono" style={{ fontSize: "11.5px" }}>
                {packageFiles.length} {t("files", "dosya")} ·{" "}
                {formatBytes(filesCourse.total_bytes)}
              </span>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => filesDialogRef.current?.close()}
            aria-label={t("Close", "Kapat")}
          >
            <X size={16} />
          </button>
        </div>

        <div className="admin-dialog-body">
          {fileStatus && <div className="callout-note">{fileStatus}</div>}

          {/* Single File Upload / Replace Bar */}
          <div
            className="admin-inline-row"
            style={{
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border-subtle)",
              background: "var(--bg-base)",
            }}
          >
            <input
              className="input mono"
              placeholder={t(
                "Target folder (optional, e.g. slides or labs)",
                "Hedef alt klasör (opsiyonel, örn. slides veya labs)"
              )}
              value={singleUploadFolder}
              onChange={(e) => setSingleUploadFolder(e.target.value)}
            />
            <label
              className="btn btn-sm"
              style={{ cursor: "pointer", flexShrink: 0 }}
            >
              <Upload size={13} aria-hidden="true" />
              <span>
                {t(
                  "Add / Replace Single File",
                  "Tekil Dosya Yükle / Değiştir"
                )}
              </span>
              <input
                type="file"
                className="visually-hidden"
                onChange={handleSingleFileUpload}
              />
            </label>
          </div>

          {editingFilePath ? (
            <div style={{ display: "grid", gap: "10px" }}>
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
                  {editingFilePath}
                </span>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => {
                      setEditingFilePath(null);
                      setEditingFileContent("");
                    }}
                  >
                    {t("← Back to File List", "← Dosya Listesine Dön")}
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={savingFileContent}
                    onClick={handleSaveTextFile}
                  >
                    <Save size={13} aria-hidden="true" />
                    <span>
                      {savingFileContent
                        ? t("Saving...", "Kaydediliyor...")
                        : t("Save File Live", "Dosyayı Kaydet & Yayınla")}
                    </span>
                  </button>
                </div>
              </div>

              <textarea
                className="textarea mono"
                style={{
                  minHeight: "380px",
                  fontFamily:
                    "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                  fontSize: "12.5px",
                  lineHeight: 1.5,
                }}
                value={editingFileContent}
                onChange={(e) => setEditingFileContent(e.target.value)}
              />
            </div>
          ) : (
            <>
              <input
                type="search"
                className="input"
                placeholder={t(
                  "Filter files (e.g. index.html, course.js, slides/)...",
                  "Dosyalarda ara (örn. index.html, course.js, slides/)..."
                )}
                value={fileSearch}
                onChange={(e) => setFileSearch(e.target.value)}
              />

              <div
                className="admin-table-wrap"
                style={{ maxHeight: "380px", overflowY: "auto" }}
              >
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t("File Path", "Dosya Yolu")}</th>
                      <th>{t("Size", "Boyut")}</th>
                      <th>{t("Actions", "İşlemler")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFiles.map((f) => (
                      <tr key={f.id}>
                        <td className="mono" style={{ wordBreak: "break-all" }}>
                          {f.file_path}
                          {filesCourse?.entry_file === f.file_path && (
                            <span
                              className="badge badge-accent"
                              style={{ marginLeft: "6px" }}
                            >
                              {t("Entry", "Ana Sayfa")}
                            </span>
                          )}
                        </td>
                        <td className="mono">{formatBytes(f.size_bytes)}</td>
                        <td>
                          <div style={{ display: "flex", gap: "6px" }}>
                            {filesCourse && (
                              <a
                                href={`/${filesCourse.slug}/${f.file_path}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm btn-ghost"
                              >
                                <ExternalLink size={12} aria-hidden="true" />
                              </a>
                            )}
                            {f.is_editable_text && (
                              <button
                                type="button"
                                className="btn btn-sm"
                                disabled={loadingFileContent}
                                onClick={() => openTextFileEditor(f.file_path)}
                              >
                                <Pencil size={12} aria-hidden="true" />
                                <span>{t("Edit Code", "Düzenle")}</span>
                              </button>
                            )}
                            {filesCourse?.entry_file !== f.file_path && (
                              <button
                                type="button"
                                className="btn btn-sm btn-danger"
                                onClick={() =>
                                  handleDeleteSingleFile(f.file_path)
                                }
                                aria-label={t("Delete file", "Dosyayı sil")}
                              >
                                <Trash2 size={12} aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </dialog>

      {/* Modal 3: Confirm Course Deletion */}
      <dialog
        ref={delDialogRef}
        className="admin-dialog"
        aria-labelledby="del-course-title"
      >
        <div className="admin-dialog-head">
          <h3 id="del-course-title" className="section-title">
            {t("Delete Course Package", "Ders Paketini Sil")}
          </h3>
        </div>
        <div className="admin-dialog-body">
          <p>
            {deleteTarget
              ? t(
                  `Are you sure you want to delete "${deleteTarget.title_en}" and remove /${deleteTarget.slug} from the live site?`,
                  `"${deleteTarget.title_tr}" ders paketini silmek ve /${deleteTarget.slug} adresini yayından kaldırmak istediğinizden emin misiniz?`
                )
              : ""}
          </p>
        </div>
        <div className="admin-dialog-foot">
          <button
            type="button"
            className="btn"
            onClick={() => delDialogRef.current?.close()}
          >
            {t("Cancel", "İptal")}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirmDelete}
          >
            {t("Delete Course", "Dersi Sil")}
          </button>
        </div>
      </dialog>
    </div>
  );
}
