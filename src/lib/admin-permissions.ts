export type AdminTabId =
  | "overview"
  | "analytics"
  | "courses"
  | "global"
  | "home"
  | "about"
  | "pages_meta"
  | "programs"
  | "projects"
  | "models"
  | "publications"
  | "people"
  | "training"
  | "highlights"
  | "media"
  | "inbox"
  | "users"
  | "security";

export type AdminRole = "super_admin" | "editor";

export interface AdminUserProfile {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: AdminRole;
  permissions: AdminTabId[];
  is_active: boolean;
}

export interface PermissionGroupDef {
  id: string;
  label_en: string;
  label_tr: string;
  items: Array<{
    id: Exclude<AdminTabId, "users">;
    label_en: string;
    label_tr: string;
    desc_en: string;
    desc_tr: string;
  }>;
}

export const PERMISSION_TREE: PermissionGroupDef[] = [
  {
    id: "monitoring",
    label_en: "Overview & Analytics",
    label_tr: "Genel Bakış & İstatistikler",
    items: [
      {
        id: "overview",
        label_en: "Overview",
        label_tr: "Genel Bakış",
        desc_en: "Admin dashboard summary & quick shortcuts",
        desc_tr: "Yönetim paneli özeti ve hızlı kısayollar",
      },
      {
        id: "analytics",
        label_en: "Statistics",
        label_tr: "İstatistikler",
        desc_en: "Visitor traffic, map & course analytics",
        desc_tr: "Ziyaretçi trafiği, harita ve ders istatistikleri",
      },
    ],
  },
  {
    id: "courses",
    label_en: "Teaching & Course Modules",
    label_tr: "Eğitim & Ders Paketleri",
    items: [
      {
        id: "courses",
        label_en: "Courses & HTML Packages",
        label_tr: "Dersler & HTML Paketleri",
        desc_en: "Upload ZIPs, edit HTML files & reorder courses",
        desc_tr: "ZIP paketleri yükleme, HTML düzenleme ve sıralama",
      },
    ],
  },
  {
    id: "site_settings",
    label_en: "Site Pages & Global Settings",
    label_tr: "Sayfa & Site Ayarları",
    items: [
      {
        id: "global",
        label_en: "Global & Contact",
        label_tr: "Genel & İletişim",
        desc_en: "Site header, footer, email & contact details",
        desc_tr: "Üst/alt bilgi, bildirim e-postası ve iletişim",
      },
      {
        id: "home",
        label_en: "Home Page",
        label_tr: "Ana Sayfa",
        desc_en: "Hero, spotlight carousel, pillars & showcase",
        desc_tr: "Üst alan, makale vitrini, araştırma sütunları",
      },
      {
        id: "about",
        label_en: "About Page",
        label_tr: "Hakkında Sayfası",
        desc_en: "Lab mission, scope & live metrics",
        desc_tr: "Misyon, araştırma kapsamı ve metrikler",
      },
      {
        id: "pages_meta",
        label_en: "Page Intros & Notes",
        label_tr: "Sayfa Başlıkları",
        desc_en: "Intro banners & descriptions of subpages",
        desc_tr: "Alt sayfaların başlık ve giriş metinleri",
      },
    ],
  },
  {
    id: "collections",
    label_en: "Research & Content Collections",
    label_tr: "Araştırma & İçerik Koleksiyonları",
    items: [
      {
        id: "programs",
        label_en: "Research Programs",
        label_tr: "Araştırma Programları",
        desc_en: "Create, edit and reorder research tracks",
        desc_tr: "Araştırma programlarını ekleme ve düzenleme",
      },
      {
        id: "projects",
        label_en: "Projects & Demos",
        label_tr: "Projeler & Demolar",
        desc_en: "Manage project cards, demos and covers",
        desc_tr: "Proje kartları, demolar ve kapak görselleri",
      },
      {
        id: "models",
        label_en: "Model Library",
        label_tr: "Model Kütüphanesi",
        desc_en: "Frameworks, models and technical outputs",
        desc_tr: "Referans çerçeveler ve model çıktıları",
      },
      {
        id: "publications",
        label_en: "Publications",
        label_tr: "Yayınlar",
        desc_en: "Articles, proceedings, theses and citations",
        desc_tr: "Makaleler, bildiriler, tezler ve atıflar",
      },
      {
        id: "people",
        label_en: "People & Team",
        label_tr: "Ekip",
        desc_en: "Team profiles, groups and avatars",
        desc_tr: "Ekip profilleri, gruplar ve fotoğraflar",
      },
      {
        id: "training",
        label_en: "Training & Consulting",
        label_tr: "Eğitim & Danışmanlık",
        desc_en: "Workshops, executive training & consulting",
        desc_tr: "Kurumsal eğitimler ve danışmanlık başlıkları",
      },
      {
        id: "highlights",
        label_en: "News & Highlights",
        label_tr: "Haberler & Gündem",
        desc_en: "Announcements, news & featured highlights",
        desc_tr: "Duyurular, haberler ve öne çıkanlar",
      },
    ],
  },
  {
    id: "operations",
    label_en: "Media, Inbox & Account",
    label_tr: "Medya, Mesajlar & Hesap",
    items: [
      {
        id: "media",
        label_en: "Media Library",
        label_tr: "Medya Kütüphanesi",
        desc_en: "Upload, manage and restore images/PDFs",
        desc_tr: "Görsel/PDF yükleme ve yedek geri yükleme",
      },
      {
        id: "inbox",
        label_en: "Contact Inquiries",
        label_tr: "Gelen Mesajlar",
        desc_en: "Read & manage contact form submissions",
        desc_tr: "İletişim formundan gelen mesajları yönetme",
      },
      {
        id: "security",
        label_en: "Security (Own Password)",
        label_tr: "Güvenlik (Kendi Şifresi)",
        desc_en: "Allow user to change their own password",
        desc_tr: "Kullanıcının kendi şifresini değiştirmesi",
      },
    ],
  },
];

export const ALL_ASSIGNABLE_TABS: Exclude<AdminTabId, "users">[] =
  PERMISSION_TREE.flatMap((group) => group.items.map((item) => item.id));

export const ALL_ADMIN_TABS: AdminTabId[] = [...ALL_ASSIGNABLE_TABS, "users"];

const VALID_TAB_SET = new Set<string>(ALL_ADMIN_TABS);

export function sanitizePermissions(raw: unknown): AdminTabId[] {
  if (!Array.isArray(raw)) return [];
  const out: AdminTabId[] = [];
  const seen = new Set<string>();
  for (const entry of raw) {
    if (typeof entry === "string" && VALID_TAB_SET.has(entry) && entry !== "users" && !seen.has(entry)) {
      seen.add(entry);
      out.push(entry as AdminTabId);
    }
  }
  return out;
}

export function hasTabPermission(
  user: Pick<AdminUserProfile, "role" | "permissions" | "is_active"> | null | undefined,
  tab: AdminTabId
): boolean {
  if (!user || !user.is_active) return false;
  if (user.role === "super_admin") return true;
  if (tab === "users") return false;
  return user.permissions.includes(tab);
}
