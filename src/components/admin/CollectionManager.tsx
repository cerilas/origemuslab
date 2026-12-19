"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import type { CollectionKey } from "@/lib/admin-collections";

interface FieldDef {
  key: string;
  label: string;
  type:
    | "text"
    | "textarea"
    | "number"
    | "checkbox"
    | "select"
    | "tags"
    | "links"
    | "badges"
    | "simpleBadges"
    | "bullets"
    | "image"
    | "authorIds";
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
}

interface CollectionSchema {
  titleEn: string;
  titleTr: string;
  summaryKey: string;
  subKey?: string;
  defaults: Record<string, unknown>;
  fields: FieldDef[];
}

const SCHEMAS: Record<CollectionKey, CollectionSchema> = {
  programs: {
    titleEn: "Research Programs",
    titleTr: "Araştırma Programları",
    summaryKey: "title_en",
    subKey: "slug",
    defaults: {
      slug: "",
      title_en: "",
      title_tr: "",
      description_en: "",
      description_tr: "",
      tags: [],
      related_links: [],
      cover_image: "/img/visuals/hero-system.jpg",
      sort_order: 10,
      is_published: true,
    },
    fields: [
      { key: "slug", label: "Short Code (e.g. gt, ai, uav)", type: "text" },
      { key: "cover_image", label: "Cover Image URL / Upload", type: "image" },
      { key: "title_en", label: "Title (EN)", type: "text" },
      { key: "title_tr", label: "Title (TR)", type: "text" },
      { key: "description_en", label: "Description (EN)", type: "textarea" },
      { key: "description_tr", label: "Description (TR)", type: "textarea" },
      { key: "tags", label: "Tags (comma-separated)", type: "tags" },
      { key: "related_links", label: "Related Links", type: "links" },
      { key: "sort_order", label: "Sort Order", type: "number" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
  },
  projects: {
    titleEn: "Projects & Demos",
    titleTr: "Projeler & Demolar",
    summaryKey: "title_en",
    subKey: "category_en",
    defaults: {
      category_slug: "uav",
      category_en: "UAV Coordination",
      category_tr: "UAV Koordinasyonu",
      title_en: "",
      title_tr: "",
      summary_en: "",
      summary_tr: "",
      status: "In progress",
      links: [],
      cover_image: "/img/visuals/lab-uav.jpg",
      sort_order: 10,
      is_published: true,
    },
    fields: [
      {
        key: "category_slug",
        label: "Category Code (uav, game, energy, ml, portfolio, digital, tourism)",
        type: "text",
      },
      { key: "cover_image", label: "Cover Image URL / Upload", type: "image" },
      { key: "category_en", label: "Category Title (EN)", type: "text" },
      { key: "category_tr", label: "Category Title (TR)", type: "text" },
      { key: "title_en", label: "Project Title (EN)", type: "text" },
      { key: "title_tr", label: "Project Title (TR)", type: "text" },
      { key: "summary_en", label: "Summary (EN)", type: "textarea" },
      { key: "summary_tr", label: "Summary (TR)", type: "textarea" },
      {
        key: "status",
        label: "Status",
        type: "select",
        options: [
          { value: "In progress", label: "In progress / Devam ediyor" },
          { value: "Under review", label: "Under review / Değerlendirmede" },
          { value: "Published", label: "Published / Yayımlandı" },
          { value: "Demo", label: "Demo" },
        ],
      },
      { key: "links", label: "Links", type: "links" },
      { key: "sort_order", label: "Sort Order", type: "number" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
  },
  models: {
    titleEn: "Model Library",
    titleTr: "Model Kütüphanesi",
    summaryKey: "title_en",
    subKey: "section_en",
    defaults: {
      section_slug: "game",
      section_en: "Game theory",
      section_tr: "Oyun teorisi",
      item_kind: "card",
      title_en: "",
      title_tr: "",
      description_en: "",
      description_tr: "",
      outputs_en: "",
      outputs_tr: "",
      cover_image: "/img/visuals/hero-system.jpg",
      sort_order: 10,
      is_published: true,
    },
    fields: [
      {
        key: "section_slug",
        label: "Section Code (principles, game, rl, opt, uav, forecast, portfolio)",
        type: "text",
      },
      { key: "cover_image", label: "Cover Image URL / Upload", type: "image" },
      { key: "section_en", label: "Section Heading (EN)", type: "text" },
      { key: "section_tr", label: "Section Heading (TR)", type: "text" },
      {
        key: "item_kind",
        label: "Display Style",
        type: "select",
        options: [
          { value: "card", label: "Grid Card" },
          { value: "banner", label: "Full-width Banner" },
          { value: "wide", label: "Wide Note Card" },
        ],
      },
      { key: "title_en", label: "Title (EN)", type: "text" },
      { key: "title_tr", label: "Title (TR)", type: "text" },
      { key: "description_en", label: "Description (EN)", type: "textarea" },
      { key: "description_tr", label: "Description (TR)", type: "textarea" },
      { key: "outputs_en", label: "Outputs Line (EN)", type: "text" },
      { key: "outputs_tr", label: "Outputs Line (TR)", type: "text" },
      { key: "sort_order", label: "Sort Order", type: "number" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
  },
  publications: {
    titleEn: "Publications",
    titleTr: "Yayınlar",
    summaryKey: "citation_en",
    subKey: "year",
    defaults: {
      anchor_id: "",
      year: 2026,
      pub_type: "journal",
      category_en: "Journal Articles",
      category_tr: "Dergi Makaleleri",
      citation_en: "",
      citation_tr: "",
      badges: [
        {
          label_en: "Type",
          label_tr: "Tür",
          value_en: "Journal",
          value_tr: "Dergi",
          emphasis: true,
        },
      ],
      focus_tags: [],
      author_ids: [],
      links: [],
      note_en: "",
      note_tr: "",
      cover_image: "/img/visuals/cover-publications.jpg",
      sort_order: 1,
      is_published: true,
    },
    fields: [
      { key: "year", label: "Year", type: "number" },
      { key: "cover_image", label: "Cover Image URL / Upload", type: "image" },
      {
        key: "pub_type",
        label: "Publication Type",
        type: "select",
        options: [
          { value: "journal", label: "Journal Article" },
          { value: "conference", label: "Conference Paper" },
          { value: "bookchapter", label: "Book Chapter" },
          { value: "thesis", label: "Thesis" },
          { value: "editorial", label: "Editorial Role" },
          { value: "editor", label: "Edited Book" },
          { value: "book", label: "Book" },
        ],
      },
      { key: "category_en", label: "Category Group (EN)", type: "text" },
      { key: "category_tr", label: "Category Group (TR)", type: "text" },
      { key: "citation_en", label: "APA Citation (EN)", type: "textarea" },
      { key: "citation_tr", label: "APA Citation (TR)", type: "textarea" },
      { key: "badges", label: "Metadata Badges", type: "badges" },
      { key: "focus_tags", label: "Focus Tags (comma-separated)", type: "tags" },
      {
        key: "author_ids",
        label: "Linked Team Authors / İlişkili Ekip Yazarları (APA künyesi de otomatik eşleşir)",
        type: "authorIds",
      },
      { key: "links", label: "External Links (DOI, PDF, etc.)", type: "links" },
      { key: "anchor_id", label: "Link Code (optional)", type: "text" },
      { key: "note_en", label: "Footer Note (EN)", type: "text" },
      { key: "note_tr", label: "Footer Note (TR)", type: "text" },
      { key: "sort_order", label: "Sort Order", type: "number" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
  },
  people: {
    titleEn: "People & Team",
    titleTr: "Ekip & Katkı Sağlayanlar",
    summaryKey: "display_name_en",
    subKey: "group_slug",
    defaults: {
      group_slug: "collaborators",
      name: "",
      display_name_en: "",
      display_name_tr: "",
      role_en: "",
      role_tr: "",
      affiliation_en: "",
      affiliation_tr: "",
      bio_en: "",
      bio_tr: "",
      secondary_bio_en: "",
      secondary_bio_tr: "",
      keywords_en: "",
      keywords_tr: "",
      image_url: "",
      links: [],
      sort_order: 10,
      is_published: true,
    },
    fields: [
      {
        key: "group_slug",
        label: "Classification / Sınıflandırma",
        type: "select",
        options: [
          { value: "lead", label: "Founder & Lead / Kurucu & Baş Araştırmacı" },
          { value: "faculty", label: "Academic Researchers & Faculty / Akademik Ekip" },
          { value: "collaborators", label: "Collaborators & Partners / İşbirlikçileri & Ortaklar" },
          { value: "phd", label: "Doctoral (PhD) Researchers / Doktora Araştırmacıları" },
          { value: "graduate", label: "Graduate (MSc) Contributors / Yüksek Lisans" },
          { value: "students", label: "Student Researchers / Öğrenci Araştırmacılar" },
          { value: "alumni", label: "Alumni / Mezunlar" },
        ],
      },
      { key: "name", label: "Short Name", type: "text" },
      { key: "display_name_en", label: "Display Name & Title (EN)", type: "text" },
      { key: "display_name_tr", label: "Display Name & Title (TR)", type: "text" },
      { key: "role_en", label: "Role (EN)", type: "text" },
      { key: "role_tr", label: "Role (TR)", type: "text" },
      { key: "affiliation_en", label: "Affiliation (EN)", type: "text" },
      { key: "affiliation_tr", label: "Affiliation (TR)", type: "text" },
      { key: "bio_en", label: "Bio (EN)", type: "textarea" },
      { key: "bio_tr", label: "Bio (TR)", type: "textarea" },
      { key: "secondary_bio_en", label: "Secondary Bio (EN)", type: "textarea" },
      { key: "secondary_bio_tr", label: "Secondary Bio (TR)", type: "textarea" },
      { key: "keywords_en", label: "Keywords (EN)", type: "text" },
      { key: "keywords_tr", label: "Keywords (TR)", type: "text" },
      { key: "image_url", label: "Portrait Image URL / Upload", type: "image" },
      { key: "links", label: "Profile Links", type: "links" },
      { key: "sort_order", label: "Sort Order", type: "number" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
  },
  training: {
    titleEn: "Training & Consulting",
    titleTr: "Eğitim & Danışmanlık",
    summaryKey: "title_en",
    subKey: "section_en",
    defaults: {
      section_slug: "training",
      section_en: "Training Programs",
      section_tr: "Eğitim Programları",
      section_meta_en: "Portfolio",
      section_meta_tr: "Portföy",
      title_en: "",
      title_tr: "",
      description_en: "",
      description_tr: "",
      bullets: [],
      badges: [],
      tags: [],
      note_en: "",
      note_tr: "",
      cover_image: "/img/visuals/cover-training.jpg",
      sort_order: 10,
      is_published: true,
    },
    fields: [
      {
        key: "section_slug",
        label: "Section Code (training, workshops, consulting, partnerships)",
        type: "text",
      },
      { key: "cover_image", label: "Cover Image URL / Upload", type: "image" },
      { key: "section_en", label: "Section Heading (EN)", type: "text" },
      { key: "section_tr", label: "Section Heading (TR)", type: "text" },
      { key: "section_meta_en", label: "Section Meta (EN)", type: "text" },
      { key: "section_meta_tr", label: "Section Meta (TR)", type: "text" },
      { key: "title_en", label: "Card Title (EN)", type: "text" },
      { key: "title_tr", label: "Card Title (TR)", type: "text" },
      { key: "description_en", label: "Description (EN)", type: "textarea" },
      { key: "description_tr", label: "Description (TR)", type: "textarea" },
      { key: "bullets", label: "Bullet Points", type: "bullets" },
      { key: "badges", label: "Badges", type: "simpleBadges" },
      { key: "tags", label: "Representative Topics (comma-separated)", type: "tags" },
      { key: "note_en", label: "Bottom Note (EN)", type: "text" },
      { key: "note_tr", label: "Bottom Note (TR)", type: "text" },
      { key: "sort_order", label: "Sort Order", type: "number" },
      { key: "is_published", label: "Published", type: "checkbox" },
    ],
  },
  highlights: {
    titleEn: "News & Highlights",
    titleTr: "Haberler & Gündem",
    summaryKey: "title_en",
    subKey: "date_iso",
    defaults: {
      section_slug: "news",
      category: "news",
      year: new Date().getFullYear(),
      date_iso: new Date().toISOString().slice(0, 10),
      date_display: new Date().toISOString().slice(0, 10),
      title_en: "",
      title_tr: "",
      summary_en: "",
      summary_tr: "",
      authors: "",
      tags: [],
      links: [],
      cover_image: "/img/visuals/hero-system.jpg",
      is_featured: false,
      sort_order: 1,
      is_published: true,
    },
    fields: [
      {
        key: "section_slug",
        label: "Section / Bölüm",
        type: "select",
        options: [
          { value: "news", label: "News / Haberler" },
          { value: "recent", label: "Recent / Son Gelişmeler" },
          { value: "announcements", label: "Announcements / Duyurular" },
          { value: "calls", label: "Calls / Çağrılar" },
          { value: "events", label: "Events / Etkinlikler" },
          { value: "media", label: "Media / Medya" },
        ],
      },
      {
        key: "category",
        label: "Category / Kategori",
        type: "select",
        options: [
          { value: "news", label: "News / Haber" },
          { value: "announcement", label: "Announcement / Duyuru" },
          { value: "output", label: "Output / Çıktı" },
          { value: "event", label: "Event / Etkinlik" },
          { value: "call", label: "Call / Çağrı" },
          { value: "media", label: "Media / Medya" },
        ],
      },
      {
        key: "is_featured",
        label: "Featured / Öne Çıkar (Üst Duyuru Bandına & En Üste Sabitle)",
        type: "checkbox",
      },
      { key: "date_iso", label: "Date / Tarih (YYYY-MM-DD)", type: "text" },
      { key: "year", label: "Year / Yıl", type: "number" },
      { key: "date_display", label: "Display Date or Location / Gösterilen Tarih veya Yer", type: "text" },
      { key: "cover_image", label: "Cover Image URL / Görsel Yükle", type: "image" },
      { key: "title_en", label: "Title (EN)", type: "text" },
      { key: "title_tr", label: "Başlık (TR)", type: "text" },
      { key: "summary_en", label: "News Text / Summary (EN)", type: "textarea" },
      { key: "summary_tr", label: "Haber Metni / Özet (TR)", type: "textarea" },
      { key: "authors", label: "Authors or Source / Yazar veya Kaynak (opsiyonel)", type: "text" },
      { key: "tags", label: "Tags / Etiketler (virgülle ayırın)", type: "tags" },
      { key: "links", label: "Action Links / Bağlantı Butonları", type: "links" },
      { key: "sort_order", label: "Sort Order / Sıra", type: "number" },
      { key: "is_published", label: "Published / Yayında", type: "checkbox" },
    ],
  },
};

export function CollectionManager({
  collection,
  fieldOptionsOverride,
  defaultOverrides,
  onMutate,
  onCountChange,
}: {
  collection: CollectionKey;
  fieldOptionsOverride?: Record<string, Array<{ value: string; label: string }>>;
  defaultOverrides?: Record<string, unknown>;
  onMutate?: () => void;
  onCountChange?: (count: number) => void;
}) {
  const { t } = useLang();
  const schema = SCHEMAS[collection];
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [teamOptions, setTeamOptions] = useState<
    Array<{ id: number; name: string }>
  >([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const delDialogRef = useRef<HTMLDialogElement>(null);

  const refreshItems = async () => {
    const res = await fetch(`/api/admin/${collection}`);
    if (res.ok) {
      const data = (await res.json()) as { items: Array<Record<string, unknown>> };
      setItems(data.items);
      onCountChange?.(data.items.length);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/${collection}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items: Array<Record<string, unknown>> } | null) => {
        if (active && data) {
          setItems(data.items);
        }
      })
      .catch(() => {});
    if (collection === "publications") {
      fetch("/api/admin/people")
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data: {
              items: Array<{ id: number; name: string; display_name_tr?: string }>;
            } | null
          ) => {
            if (active && data?.items) {
              setTeamOptions(
                data.items
                  .filter(
                    (p) =>
                      !String(p.name || "")
                        .toLowerCase()
                        .includes("partner")
                  )
                  .map((p) => ({
                    id: Number(p.id),
                    name: String(p.display_name_tr || p.name),
                  }))
              );
            }
          }
        )
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [collection]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return items;
    return items.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(q)
    );
  }, [items, search]);

  const openEditor = (item: Record<string, unknown> | null) => {
    setSaveError("");
    if (item) {
      setEditing(structuredClone(item));
      setIsNew(false);
    } else {
      setEditing({
        ...structuredClone(schema.defaults),
        ...(defaultOverrides ? structuredClone(defaultOverrides) : {}),
      });
      setIsNew(true);
    }
    dialogRef.current?.showModal();
  };

  const closeEditor = () => {
    dialogRef.current?.close();
    setEditing(null);
    setSaveError("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setSaveError("");
    try {
      const url = isNew
        ? `/api/admin/${collection}`
        : `/api/admin/${collection}/${editing.id}`;
      const method = isNew ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        closeEditor();
        await refreshItems();
        onMutate?.();
      } else {
        const errData = (await res.json().catch(() => ({}))) as {
          error?: string;
        };
        setSaveError(
          errData.error || t("Failed to save item.", "Kayıt kaydedilemedi.")
        );
      }
    } catch {
      setSaveError(t("Network error while saving.", "Kaydetme sırasında ağ hatası."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (item: Record<string, unknown>) => {
    setDeleteTarget(item);
    delDialogRef.current?.showModal();
  };

  const executeDelete = async () => {
    if (!deleteTarget) return;
    await fetch(`/api/admin/${collection}/${deleteTarget.id}`, {
      method: "DELETE",
    });
    delDialogRef.current?.close();
    setDeleteTarget(null);
    await refreshItems();
    onMutate?.();
  };

  const updateField = (key: string, val: unknown) => {
    setEditing((prev) => (prev ? { ...prev, [key]: val } : prev));
  };

  const handleImageUpload = async (
    key: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/media", { method: "POST", body: fd });
    if (res.ok) {
      const data = (await res.json()) as { url: string };
      updateField(key, data.url);
    }
    e.target.value = "";
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">
            {t(schema.titleEn, schema.titleTr)}
          </h2>
          <p className="muted mono" style={{ fontSize: "12px" }}>
            {items.length} {t("items", "kayıt")}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => openEditor(null)}
        >
          <Plus size={14} />
          <span>{t("Add New", "Yeni Ekle")}</span>
        </button>
      </div>

      <div className="filter-bar" style={{ marginTop: "10px" }}>
        <div className="field-group">
          <label htmlFor="adm-col-search" className="field-label">
            {t("Filter records", "Kayıtlarda ara")}
          </label>
          <input
            id="adm-col-search"
            type="search"
            className="input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("Search...", "Ara...")}
          />
        </div>
      </div>

      <div
        className="admin-table-wrap mt-2"
        tabIndex={0}
        role="region"
        aria-label={t(schema.titleEn, schema.titleTr)}
      >
        <table className="admin-table">
          <thead>
            <tr>
              <th className="admin-col-desktop">#</th>
              <th>{t("Cover", "Görsel")}</th>
              <th>{t("Title / Content", "Başlık / İçerik")}</th>
              {schema.subKey && <th>{t("Group / Meta", "Grup / Meta")}</th>}
              <th className="admin-col-desktop">{t("Order", "Sıra")}</th>
              <th>{t("Status", "Durum")}</th>
              <th>{t("Actions", "İşlemler")}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const thumb = String(item.cover_image || item.image_url || "");
              return (
              <tr key={String(item.id)}>
                <td className="mono admin-col-desktop">{String(item.id)}</td>
                <td>
                  {thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb}
                      alt=""
                      style={{
                        width: collection === "publications" ? "38px" : "52px",
                        height: collection === "publications" ? "50px" : "34px",
                        objectFit: "cover",
                        borderRadius: "4px",
                        border: "1px solid var(--border-subtle)",
                      }}
                    />
                  ) : (
                    <span className="muted mono" style={{ fontSize: "11px" }}>—</span>
                  )}
                </td>
                <td className="admin-cell-wrap">
                  {Boolean(item.is_featured) && (
                    <span
                      className="badge badge-accent"
                      style={{ marginRight: "6px" }}
                    >
                      {t("Pinned", "Sabit")}
                    </span>
                  )}
                  {String(
                    t(
                      String(item[schema.summaryKey] || ""),
                      String(item.title_tr || item[schema.summaryKey] || "")
                    ) || "—"
                  ).slice(0, 140)}
                </td>
                {schema.subKey && (
                  <td className="mono">
                    {String(item[schema.subKey] || "—")}
                  </td>
                )}
                <td className="mono admin-col-desktop">
                  {String(item.sort_order ?? 0)}
                </td>
                <td>
                  <span
                    className={`badge ${
                      item.is_published ? "badge-accent" : ""
                    }`}
                  >
                    {item.is_published
                      ? t("Published", "Yayında")
                      : t("Draft", "Taslak")}
                  </span>
                </td>
                <td>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => openEditor(item)}
                      aria-label={t("Edit item", "Kaydı düzenle")}
                    >
                      <Pencil size={13} aria-hidden="true" />
                      <span className="admin-btn-label">
                        {t("Edit", "Düzenle")}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => confirmDelete(item)}
                      aria-label={t("Delete item", "Kaydı sil")}
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit / Create Dialog */}
      <dialog ref={dialogRef} className="admin-dialog" aria-labelledby="dlg-title">
        <form onSubmit={handleSave}>
          <div className="admin-dialog-head">
            <h3 id="dlg-title" className="section-title">
              {isNew
                ? t(`New ${schema.titleEn}`, `Yeni ${schema.titleTr}`)
                : t(`Edit ${schema.titleEn}`, `${schema.titleTr} Düzenle`)}
            </h3>
            <button
              type="button"
              className="icon-btn"
              onClick={closeEditor}
              aria-label={t("Close", "Kapat")}
            >
              <X size={16} />
            </button>
          </div>

          <div className="admin-dialog-body">
            {saveError && (
              <div
                className="callout-note"
                style={{ borderColor: "var(--danger)", margin: 0 }}
              >
                {saveError}
              </div>
            )}
            {editing &&
              schema.fields.map((field) => {
                const val = editing[field.key];

                if (field.type === "checkbox") {
                  return (
                    <label
                      key={field.key}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          updateField(field.key, e.target.checked)
                        }
                      />
                      <span>{field.label}</span>
                    </label>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.key} className="field-group">
                      <label className="field-label">{field.label}</label>
                      <textarea
                        className="textarea"
                        value={String(val ?? "")}
                        onChange={(e) =>
                          updateField(field.key, e.target.value)
                        }
                      />
                    </div>
                  );
                }

                if (field.type === "number") {
                  return (
                    <div key={field.key} className="field-group">
                      <label className="field-label">{field.label}</label>
                      <input
                        type="number"
                        className="input"
                        value={Number(val ?? 0)}
                        onChange={(e) =>
                          updateField(field.key, Number(e.target.value))
                        }
                      />
                    </div>
                  );
                }

                if (field.type === "select") {
                  const baseOpts =
                    fieldOptionsOverride?.[field.key] || field.options || [];
                  const curStr = String(val ?? "");
                  const hasCur = baseOpts.some((o) => o.value === curStr);
                  const opts =
                    curStr && !hasCur
                      ? [...baseOpts, { value: curStr, label: curStr }]
                      : baseOpts;
                  return (
                    <div key={field.key} className="field-group">
                      <label className="field-label">{field.label}</label>
                      <select
                        className="select"
                        value={curStr}
                        onChange={(e) =>
                          updateField(field.key, e.target.value)
                        }
                      >
                        {opts.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === "tags") {
                  const arr = Array.isArray(val) ? (val as string[]) : [];
                  return (
                    <div key={field.key} className="field-group">
                      <label className="field-label">{field.label}</label>
                      <input
                        type="text"
                        className="input"
                        value={arr.join(", ")}
                        onChange={(e) =>
                          updateField(
                            field.key,
                            e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean)
                          )
                        }
                      />
                    </div>
                  );
                }

                if (field.type === "authorIds") {
                  const selectedIds = Array.isArray(val)
                    ? (val as number[]).map(Number)
                    : [];
                  return (
                    <div key={field.key} className="field-group">
                      <span className="field-label">{field.label}</span>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "8px",
                          padding: "10px",
                          borderRadius: "var(--radius-sm)",
                          border: "1px solid var(--border-subtle)",
                          background: "var(--bg-base)",
                        }}
                      >
                        {teamOptions.length === 0 ? (
                          <span className="muted" style={{ fontSize: "12px" }}>
                            {t(
                              "Authors in APA citation are matched automatically.",
                              "APA künyesindeki yazar isimleri otomatik eşleştirilir."
                            )}
                          </span>
                        ) : (
                          teamOptions.map((person) => {
                            const checked = selectedIds.includes(person.id);
                            return (
                              <label
                                key={person.id}
                                className={`chip ${checked ? "is-active" : ""}`}
                                style={{ cursor: "pointer", userSelect: "none" }}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={(e) => {
                                    const next = e.target.checked
                                      ? Array.from(
                                          new Set([...selectedIds, person.id])
                                        )
                                      : selectedIds.filter(
                                          (id) => id !== person.id
                                        );
                                    updateField(field.key, next);
                                  }}
                                />
                                <span>{person.name}</span>
                              </label>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                }

                if (field.type === "image") {
                  const imgVal = String(val ?? "");
                  return (
                    <div key={field.key} className="field-group">
                      <label className="field-label">{field.label}</label>
                      {imgVal && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imgVal}
                          alt="Preview"
                          style={{
                            width: collection === "publications" ? "108px" : "160px",
                            height: collection === "publications" ? "144px" : "90px",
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
                          value={imgVal}
                          onChange={(e) =>
                            updateField(field.key, e.target.value)
                          }
                          placeholder="/uploads/... or /img/visuals/..."
                        />
                        <label
                          className="btn btn-sm"
                          style={{ cursor: "pointer", flexShrink: 0 }}
                        >
                          <Upload size={13} />
                          <span>{t("Upload", "Yükle")}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="visually-hidden"
                            onChange={(e) => handleImageUpload(field.key, e)}
                          />
                        </label>
                      </div>
                    </div>
                  );
                }

                if (field.type === "links") {
                  const links = Array.isArray(val)
                    ? (val as Array<{
                        label_en: string;
                        label_tr: string;
                        href: string;
                        external?: boolean;
                      }>)
                    : [];
                  return (
                    <div key={field.key} className="field-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="field-label">{field.label}</span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateField(field.key, [
                              ...links,
                              {
                                label_en: "",
                                label_tr: "",
                                href: "",
                                external: false,
                              },
                            ])
                          }
                        >
                          <Plus size={12} /> {t("Add link", "Link ekle")}
                        </button>
                      </div>
                      {links.map((lnk, li) => (
                        <div
                          key={li}
                          className="admin-repeater-row admin-repeater-links"
                        >
                          <input
                            className="input"
                            placeholder="Label EN"
                            value={lnk.label_en || ""}
                            onChange={(e) => {
                              const next = [...links];
                              next[li] = { ...lnk, label_en: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="Label TR"
                            value={lnk.label_tr || ""}
                            onChange={(e) => {
                              const next = [...links];
                              next[li] = { ...lnk, label_tr: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="URL (/publications or https://...)"
                            value={lnk.href || ""}
                            onChange={(e) => {
                              const next = [...links];
                              next[li] = { ...lnk, href: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <div className="admin-repeater-actions">
                            <label
                              style={{
                                fontSize: "12px",
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={Boolean(lnk.external)}
                                onChange={(e) => {
                                  const next = [...links];
                                  next[li] = {
                                    ...lnk,
                                    external: e.target.checked,
                                  };
                                  updateField(field.key, next);
                                }}
                              />
                              Ext
                            </label>
                            <button
                              type="button"
                              className="icon-btn"
                              aria-label={t("Remove", "Kaldır")}
                              onClick={() =>
                                updateField(
                                  field.key,
                                  links.filter((_, idx) => idx !== li)
                                )
                              }
                            >
                              <Trash2 size={13} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                }

                if (field.type === "badges") {
                  const badges = Array.isArray(val)
                    ? (val as Array<{
                        label_en: string;
                        label_tr: string;
                        value_en: string;
                        value_tr: string;
                        emphasis?: boolean;
                      }>)
                    : [];
                  return (
                    <div key={field.key} className="field-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="field-label">{field.label}</span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateField(field.key, [
                              ...badges,
                              {
                                label_en: "",
                                label_tr: "",
                                value_en: "",
                                value_tr: "",
                                emphasis: false,
                              },
                            ])
                          }
                        >
                          <Plus size={12} /> {t("Add badge", "Rozet ekle")}
                        </button>
                      </div>
                      {badges.map((b, bi) => (
                        <div
                          key={bi}
                          className="admin-repeater-row admin-repeater-badges"
                        >
                          <input
                            className="input"
                            placeholder="Label EN"
                            value={b.label_en || ""}
                            onChange={(e) => {
                              const next = [...badges];
                              next[bi] = { ...b, label_en: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="Label TR"
                            value={b.label_tr || ""}
                            onChange={(e) => {
                              const next = [...badges];
                              next[bi] = { ...b, label_tr: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="Value EN"
                            value={b.value_en || ""}
                            onChange={(e) => {
                              const next = [...badges];
                              next[bi] = { ...b, value_en: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="Value TR"
                            value={b.value_tr || ""}
                            onChange={(e) => {
                              const next = [...badges];
                              next[bi] = { ...b, value_tr: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={t("Remove", "Kaldır")}
                            onClick={() =>
                              updateField(
                                field.key,
                                badges.filter((_, idx) => idx !== bi)
                              )
                            }
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                }

                if (field.type === "simpleBadges") {
                  const badges = Array.isArray(val)
                    ? (val as Array<{
                        label: string;
                        value: string;
                        emphasis?: boolean;
                      }>)
                    : [];
                  return (
                    <div key={field.key} className="field-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="field-label">{field.label}</span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateField(field.key, [
                              ...badges,
                              { label: "", value: "", emphasis: false },
                            ])
                          }
                        >
                          <Plus size={12} /> {t("Add badge", "Rozet ekle")}
                        </button>
                      </div>
                      {badges.map((b, bi) => (
                        <div
                          key={bi}
                          className="admin-repeater-row admin-repeater-pair"
                        >
                          <input
                            className="input"
                            placeholder="Label (e.g. Format)"
                            value={b.label || ""}
                            onChange={(e) => {
                              const next = [...badges];
                              next[bi] = { ...b, label: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="Value (e.g. Workshop)"
                            value={b.value || ""}
                            onChange={(e) => {
                              const next = [...badges];
                              next[bi] = { ...b, value: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={t("Remove", "Kaldır")}
                            onClick={() =>
                              updateField(
                                field.key,
                                badges.filter((_, idx) => idx !== bi)
                              )
                            }
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                }

                if (field.type === "bullets") {
                  const bullets = Array.isArray(val)
                    ? (val as Array<{ en: string; tr: string }>)
                    : [];
                  return (
                    <div key={field.key} className="field-group">
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="field-label">{field.label}</span>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() =>
                            updateField(field.key, [
                              ...bullets,
                              { en: "", tr: "" },
                            ])
                          }
                        >
                          <Plus size={12} /> {t("Add bullet", "Madde ekle")}
                        </button>
                      </div>
                      {bullets.map((b, bi) => (
                        <div
                          key={bi}
                          className="admin-repeater-row admin-repeater-pair"
                        >
                          <input
                            className="input"
                            placeholder="English"
                            value={b.en || ""}
                            onChange={(e) => {
                              const next = [...bullets];
                              next[bi] = { ...b, en: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <input
                            className="input"
                            placeholder="Turkish"
                            value={b.tr || ""}
                            onChange={(e) => {
                              const next = [...bullets];
                              next[bi] = { ...b, tr: e.target.value };
                              updateField(field.key, next);
                            }}
                          />
                          <button
                            type="button"
                            className="icon-btn"
                            aria-label={t("Remove", "Kaldır")}
                            onClick={() =>
                              updateField(
                                field.key,
                                bullets.filter((_, idx) => idx !== bi)
                              )
                            }
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  );
                }

                return (
                  <div key={field.key} className="field-group">
                    <label className="field-label">{field.label}</label>
                    <input
                      type="text"
                      className="input"
                      value={String(val ?? "")}
                      onChange={(e) => updateField(field.key, e.target.value)}
                    />
                  </div>
                );
              })}
          </div>

          <div className="admin-dialog-foot">
            <button
              type="button"
              className="btn"
              onClick={closeEditor}
            >
              {t("Cancel", "İptal")}
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? t("Saving...", "Kaydediliyor...") : t("Save", "Kaydet")}
            </button>
          </div>
        </form>
      </dialog>

      {/* Delete Confirmation Dialog */}
      <dialog ref={delDialogRef} className="admin-dialog" aria-labelledby="del-title">
        <div className="admin-dialog-head">
          <h3 id="del-title" className="section-title">
            {t("Confirm Deletion", "Silmeyi Onayla")}
          </h3>
        </div>
        <div className="admin-dialog-body">
          <p>
            {t(
              "Are you sure you want to delete this record? This action cannot be undone.",
              "Bu kaydı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz."
            )}
          </p>
        </div>
        <div className="admin-dialog-foot">
          <button
            type="button"
            className="btn"
            autoFocus
            onClick={() => delDialogRef.current?.close()}
          >
            {t("Cancel", "İptal")}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={executeDelete}
          >
            {t("Delete", "Sil")}
          </button>
        </div>
      </dialog>
    </div>
  );
}
