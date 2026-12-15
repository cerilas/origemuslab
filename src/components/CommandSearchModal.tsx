"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Cpu,
  FileText,
  Layers,
  Mail,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useLang } from "./LanguageProvider";

interface CommandItem {
  id: string;
  href: string;
  groupEn: string;
  groupTr: string;
  titleEn: string;
  titleTr: string;
  descEn: string;
  descTr: string;
  keywords: string;
  icon: React.ReactNode;
}

const COMMAND_ITEMS: CommandItem[] = [
  {
    id: "home",
    href: "/",
    groupEn: "Pages",
    groupTr: "Sayfalar",
    titleEn: "Home",
    titleTr: "Ana Sayfa",
    descEn: "Strategic Intelligence & Interactive Decision Lab",
    descTr: "Stratejik Zekâ & İnteraktif Karar Laboratuvarı",
    keywords: "home landing main index ana sayfa",
    icon: <Compass size={15} />,
  },
  {
    id: "about",
    href: "/about",
    groupEn: "Pages",
    groupTr: "Sayfalar",
    titleEn: "About Origemus",
    titleTr: "Origemus Hakkında",
    descEn: "Mission, research scope, metrics & academic context",
    descTr: "Misyon, araştırma kapsamı, metrikler & akademik bağlam",
    keywords: "about mission scope metrics founder hakkinda",
    icon: <Sparkles size={15} />,
  },
  {
    id: "programs",
    href: "/research-programs",
    groupEn: "Research",
    groupTr: "Araştırma",
    titleEn: "Research Programs",
    titleTr: "Araştırma Programları",
    descEn: "6 core tracks: Game Theory, AI/ML, Optimization, Energy, UAV, E-Commerce",
    descTr: "6 ana program: Oyun Teorisi, YZ/ML, Optimizasyon, Enerji, UAV, E-Ticaret",
    keywords: "programs game theory ai ml optimization energy uav digital",
    icon: <Layers size={15} />,
  },
  {
    id: "projects",
    href: "/projects",
    groupEn: "Research",
    groupTr: "Araştırma",
    titleEn: "Projects & Demos",
    titleTr: "Projeler & Demolar",
    descEn: "21 applied experiments, demos & coalition/routing builds",
    descTr: "21 uygulamalı deney, demo & koalisyon/rota çalışması",
    keywords: "projects demos uav shapley dea cvar portfolio tourism nudge",
    icon: <Cpu size={15} />,
  },
  {
    id: "models",
    href: "/model-library",
    groupEn: "Research",
    groupTr: "Araştırma",
    titleEn: "Model Library",
    titleTr: "Model Kütüphanesi",
    descEn: "Reference frameworks: KTAP, GPR surrogate, Q-learning, Stackelberg",
    descTr: "Referans çerçeveler: KTAP, GPR surrogate, Q-learning, Stackelberg",
    keywords: "model library ktap gpr q-learning markowitz dea tfdea nash",
    icon: <BookOpen size={15} />,
  },
  {
    id: "publications",
    href: "/publications",
    groupEn: "Outputs",
    groupTr: "Çıktılar",
    titleEn: "Publications",
    titleTr: "Yayınlar",
    descEn: "Journal articles, book chapters, conference papers & theses (2020+)",
    descTr: "Dergi makaleleri, kitap bölümleri, bildiriler & tezler (2020+)",
    keywords: "publications papers doi journal conference thesis book chapter yayin",
    icon: <FileText size={15} />,
  },
  {
    id: "highlights",
    href: "/highlights",
    groupEn: "Outputs",
    groupTr: "Çıktılar",
    titleEn: "Highlights & Updates",
    titleTr: "Gündem & Güncellemeler",
    descEn: "Latest events, calls for collaboration, editorial roles & outputs",
    descTr: "Son etkinlikler, işbirliği çağrıları, editörlük & çıktılar",
    keywords: "highlights news updates events calls announcements gundem",
    icon: <Sparkles size={15} />,
  },
  {
    id: "people",
    href: "/people",
    groupEn: "Initiative",
    groupTr: "Girişim",
    titleEn: "People & Team",
    titleTr: "Ekip & Araştırmacılar",
    descEn: "Founder Yunus Eroğlu, collaborators & graduate contributors",
    descTr: "Kurucu Yunus Eroğlu, işbirlikçiler & lisansüstü araştırmacılar",
    keywords: "people team yunus eroglu havva abukan baki unal koleoglu sarioglu kahraman",
    icon: <Users size={15} />,
  },
  {
    id: "training",
    href: "/training-consulting",
    groupEn: "Initiative",
    groupTr: "Girişim",
    titleEn: "Training & Consulting",
    titleTr: "Eğitim & Danışmanlık",
    descEn: "Technical trainings, corporate workshops & advisory services",
    descTr: "Teknik eğitimler, kurumsal atölyeler & danışmanlık hizmetleri",
    keywords: "training consulting workshops advisory egitim danismanlik",
    icon: <Layers size={15} />,
  },
  {
    id: "contact",
    href: "/contact",
    groupEn: "Initiative",
    groupTr: "Girişim",
    titleEn: "Contact & Inquiry",
    titleTr: "İletişim & Talep",
    descEn: "Email, campus map & direct research collaboration form",
    descTr: "E-posta, kampüs haritası & doğrudan işbirliği formu",
    keywords: "contact email address map inquiry gaziantep iletisim",
    icon: <Mail size={15} />,
  },
];

export function CommandSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useLang();
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
      setTimeout(() => inputRef.current?.focus(), 20);
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

  const results = useMemo(() => {
    const norm = q.toLowerCase().trim();
    if (!norm) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter((item) =>
      [
        item.titleEn,
        item.titleTr,
        item.descEn,
        item.descTr,
        item.keywords,
      ]
        .join(" ")
        .toLowerCase()
        .includes(norm)
    );
  }, [q]);

  const navigate = (href: string) => {
    onClose();
    setQ("");
    router.push(href);
  };

  return (
    <dialog
      ref={dialogRef}
      className="admin-dialog command-dialog"
      aria-labelledby="cmd-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const rect = dialogRef.current?.getBoundingClientRect();
        if (
          rect &&
          (e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom)
        ) {
          onClose();
        }
      }}
    >
      <div className="cmd-head">
        <Search size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
        <h2 id="cmd-title" className="visually-hidden">
          {t("Quick Navigation Search", "Hızlı Gezinti Arama")}
        </h2>
        <input
          ref={inputRef}
          type="search"
          className="cmd-input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t(
            "Jump to pages, KTAP, UAV, publications, people...",
            "Sayfalara, KTAP, UAV, yayınlar veya ekibe git..."
          )}
          onKeyDown={(e) => {
            if (e.key === "Enter" && results[0]) {
              e.preventDefault();
              navigate(results[0].href);
            }
          }}
        />
        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label={t("Close search", "Aramayı kapat")}
        >
          <X size={15} />
        </button>
      </div>

      <div className="cmd-list">
        {results.length === 0 ? (
          <div className="callout-note">
            {t("No matching sections found.", "Eşleşen bölüm bulunamadı.")}
          </div>
        ) : (
          results.map((item) => (
            <button
              key={item.id}
              type="button"
              className="cmd-item"
              onClick={() => navigate(item.href)}
            >
              <span className="cmd-icon">{item.icon}</span>
              <span className="cmd-body">
                <span className="cmd-title">
                  {t(item.titleEn, item.titleTr)}
                </span>
                <span className="cmd-desc">
                  {t(item.descEn, item.descTr)}
                </span>
              </span>
              <span className="badge">{t(item.groupEn, item.groupTr)}</span>
              <ArrowRight size={14} style={{ color: "var(--text-muted)" }} />
            </button>
          ))
        )}
      </div>
    </dialog>
  );
}
