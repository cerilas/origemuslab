"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { useLang } from "./LanguageProvider";
import { defaultPublicationCover } from "@/lib/default-covers";
import { extractFromApaCitation } from "@/lib/author-publications";
import type { HomeSettings, HomeSpotlightSlide, PublicationItem } from "@/lib/types";

interface ResolvedSlide {
  key: string;
  pub: PublicationItem | null;
  kickerEn: string;
  kickerTr: string;
  titleEn: string;
  titleTr: string;
  useWindDefaultTitle: boolean;
  summaryEn: string;
  summaryTr: string;
  visualMode: "wind" | "cover" | "custom";
  imageUrl: string;
  articleHref: string;
  externalLink: { labelEn: string; labelTr: string; href: string } | null;
  authorsLine: string;
  yearLabel: string;
  tags: string[];
}

export function SpotlightCarousel({
  home,
  publications,
}: {
  home: HomeSettings;
  publications: PublicationItem[];
}) {
  const { lang, theme, t } = useLang();
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const pendingTargetRef = useRef<number | null>(null);
  const settledIndexRef = useRef(0);

  const slides = useMemo<ResolvedSlide[]>(() => {
    const journalFirst = [
      ...publications.filter((p) => p.pub_type === "journal"),
      ...publications.filter((p) => p.pub_type !== "journal"),
    ];
    const fallbackPubs = journalFirst.slice(0, 3);
    const configured = Array.isArray(home.spotlight_slides)
      ? home.spotlight_slides.slice(0, 3)
      : [];
    const hasCustomConfig = configured.length > 0;

    const slots: HomeSpotlightSlide[] = [0, 1, 2].map((idx) => {
      if (configured[idx]) return configured[idx];
      const fb = fallbackPubs[idx];
      if (!hasCustomConfig && idx === 0) {
        return {
          publication_id: fb?.id ?? null,
          kicker_en: "WIND ENERGY · FEATURED ARTICLE",
          kicker_tr: "RÜZGÂR ENERJİSİ · SEÇİLMİŞ MAKALE",
          title_en: "",
          title_tr: "",
          summary_en:
            "A turbine slows the wind behind it. How does this affect the best layout for the entire wind farm?",
          summary_tr:
            "Bir türbin arkasındaki rüzgârı yavaşlatır. Bu etkiyi hesaba katınca en iyi yerleşim nasıl değişir?",
          visual_mode: "wind",
        };
      }
      return {
        publication_id: fb?.id ?? null,
        visual_mode: "cover",
      };
    });

    return slots.map((slot, idx) => {
      const pub =
        (slot.publication_id
          ? publications.find((p) => p.id === slot.publication_id)
          : null) ||
        fallbackPubs[idx] ||
        null;

      const parsedEn = pub
        ? extractFromApaCitation(pub.citation_en, pub.year)
        : { authors: "", year: "", title: "", venue: "" };
      const parsedTr = pub
        ? extractFromApaCitation(pub.citation_tr || pub.citation_en, pub.year)
        : parsedEn;

      const isDefaultWindFirstSlide =
        idx === 0 &&
        (slot.visual_mode === "wind" || (!hasCustomConfig && !slot.title_en)) &&
        !slot.title_en?.trim() &&
        !slot.title_tr?.trim();

      const kickerEn =
        slot.kicker_en?.trim() ||
        (pub
          ? `${pub.category_en || "Selected Article"} · ${pub.year}`
          : "FEATURED RESEARCH");
      const kickerTr =
        slot.kicker_tr?.trim() ||
        (pub
          ? `${pub.category_tr || "Seçilmiş Makale"} · ${pub.year}`
          : "ÖNE ÇIKAN ARAŞTIRMA");

      const titleEn =
        slot.title_en?.trim() ||
        parsedEn.title ||
        "Can wind cast a shadow?";
      const titleTr =
        slot.title_tr?.trim() ||
        parsedTr.title ||
        "Rüzgârın da gölgesi olur mu?";

      const autoSummaryEn = pub
        ? [parsedEn.venue, parsedEn.authors ? `Authors: ${parsedEn.authors}` : ""]
            .filter(Boolean)
            .join(" — ") || pub.citation_en
        : "";
      const autoSummaryTr = pub
        ? [parsedTr.venue, parsedTr.authors ? `Yazarlar: ${parsedTr.authors}` : ""]
            .filter(Boolean)
            .join(" — ") || pub.citation_tr
        : "";

      const summaryEn = slot.summary_en?.trim() || autoSummaryEn;
      const summaryTr = slot.summary_tr?.trim() || autoSummaryTr;

      const visualMode: "wind" | "cover" | "custom" =
        slot.visual_mode || (idx === 0 && !hasCustomConfig ? "wind" : "cover");

      const coverFallback = pub
        ? pub.cover_image || defaultPublicationCover(pub.pub_type, pub.citation_en)
        : "/img/visuals/cover-publications.jpg";

      const imageUrl =
        visualMode === "custom" && slot.custom_image_url?.trim()
          ? slot.custom_image_url.trim()
          : coverFallback;

      const articleHref = pub ? `/publications/${pub.id}` : "/publications";

      const ext = pub?.links?.find((l) => l.external);
      const externalLink = ext
        ? {
            labelEn: ext.label_en || "DOI / Source",
            labelTr: ext.label_tr || "DOI / Kaynak",
            href: ext.href,
          }
        : null;

      const authorsLine = parsedEn.authors
        ? `${parsedEn.authors}${pub?.year ? ` (${pub.year})` : ""}`
        : pub
        ? `${pub.year}`
        : "";

      return {
        key: `slide-${idx}-${pub?.id ?? "custom"}`,
        pub,
        kickerEn,
        kickerTr,
        titleEn,
        titleTr,
        useWindDefaultTitle: isDefaultWindFirstSlide,
        summaryEn,
        summaryTr,
        visualMode,
        imageUrl,
        articleHref,
        externalLink,
        authorsLine,
        yearLabel: pub ? String(pub.year) : "",
        tags: (pub?.focus_tags || []).slice(0, 4),
      };
    });
  }, [home.spotlight_slides, publications]);

  const computeNearestSlide = useCallback((): number => {
    const track = trackRef.current;
    if (!track || track.children.length === 0) return 0;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i++) {
      const child = track.children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.offsetWidth / 2;
      const dist = Math.abs(childCenter - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }, []);

  const scrollToSlide = useCallback(
    (targetIdx: number) => {
      const track = trackRef.current;
      if (!track || slides.length === 0) return;
      const total = slides.length;
      const wrapped = ((targetIdx % total) + total) % total;
      const child = track.children[wrapped] as HTMLElement | undefined;
      if (!child) return;

      pendingTargetRef.current = wrapped;
      setActiveIndex(wrapped);

      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const targetLeft =
        child.offsetLeft - (track.clientWidth - child.offsetWidth) / 2;

      track.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: reduced ? "auto" : "smooth",
      });
    },
    [slides.length]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let rafId = 0;
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const supportsScrollEnd = "onscrollend" in window;

    const handleSettle = () => {
      const idx = computeNearestSlide();
      pendingTargetRef.current = null;
      setActiveIndex(idx);
      if (settledIndexRef.current !== idx) {
        settledIndexRef.current = idx;
        setAnnouncement(
          lang === "tr"
            ? `Makale ${idx + 1} / ${slides.length}`
            : `Article ${idx + 1} of ${slides.length}`
        );
      }
    };

    const onScroll = () => {
      if (pendingTargetRef.current === null && !rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const idx = computeNearestSlide();
          setActiveIndex((prev) => (prev === idx ? prev : idx));
        });
      }
      if (!supportsScrollEnd) {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(handleSettle, 140);
      }
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (supportsScrollEnd) {
      track.addEventListener("scrollend", handleSettle, { passive: true });
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (debounceTimer) clearTimeout(debounceTimer);
      track.removeEventListener("scroll", onScroll);
      if (supportsScrollEnd) {
        track.removeEventListener("scrollend", handleSettle);
      }
    };
  }, [computeNearestSlide, lang, slides.length]);

  const handleStep = (delta: number) => {
    const base =
      pendingTargetRef.current !== null
        ? pendingTargetRef.current
        : activeIndex;
    scrollToSlide(base + delta);
  };

  return (
    <section
      className="spotlight-carousel-section"
      aria-roledescription="carousel"
      aria-label={t(
        "Featured Research Articles",
        "Öne Çıkan Araştırma Makaleleri"
      )}
    >
      <div className="container">
        <div className="spotlight-carousel-shell">
          <div
            ref={trackRef}
            className="spotlight-carousel-track"
            tabIndex={0}
            role="group"
            aria-label={t("Selected articles", "Seçilmiş makaleler")}
          >
            {slides.map((slide, idx) => (
              <article
                key={slide.key}
                className="wind-spotlight-card spotlight-slide-card"
                role="group"
                aria-roledescription="slide"
                aria-label={t(
                  `${idx + 1} of ${slides.length}`,
                  `${idx + 1} / ${slides.length}`
                )}
              >
                <div className="wind-spotlight-copy">
                  <div className="meta-row" style={{ justifyContent: "space-between" }}>
                    <span className="sci-code" style={{ fontWeight: 700 }}>
                      {t(slide.kickerEn, slide.kickerTr)}
                    </span>
                    <span className="badge mono">
                      {String(idx + 1).padStart(2, "0")} /{" "}
                      {String(slides.length).padStart(2, "0")}
                    </span>
                  </div>

                  <h2
                    className={`wind-spotlight-title ${
                      slide.useWindDefaultTitle ? "" : "is-article-title"
                    }`}
                  >
                    <Link
                      href={slide.articleHref}
                      className="spotlight-title-link"
                    >
                      {slide.useWindDefaultTitle ? (
                        lang === "tr" ? (
                          <>
                            Rüzgârın da <em>gölgesi</em> olur mu?
                          </>
                        ) : (
                          <>
                            Can wind cast a <em>shadow?</em>
                          </>
                        )
                      ) : (
                        t(slide.titleEn, slide.titleTr)
                      )}
                    </Link>
                  </h2>

                  {(slide.summaryEn || slide.summaryTr) && (
                    <p className="body-text spotlight-slide-summary">
                      {t(slide.summaryEn, slide.summaryTr)}
                    </p>
                  )}

                  {slide.pub && (
                    <Link
                      href={slide.articleHref}
                      className="spotlight-pub-cite-box"
                    >
                      <BookOpen
                        size={14}
                        style={{ color: "var(--accent)", flexShrink: 0, marginTop: "2px" }}
                        aria-hidden="true"
                      />
                      <div style={{ minWidth: 0 }}>
                        <div className="spotlight-pub-cite-title">
                          {extractFromApaCitation(
                            t(slide.pub.citation_en, slide.pub.citation_tr),
                            slide.pub.year
                          ).title || t(slide.pub.citation_en, slide.pub.citation_tr)}
                        </div>
                        {slide.authorsLine && (
                          <div className="mono muted" style={{ fontSize: "11.5px", marginTop: "2px" }}>
                            {slide.authorsLine}
                          </div>
                        )}
                      </div>
                    </Link>
                  )}

                  {slide.tags.length > 0 && (
                    <div className="meta-row">
                      {slide.tags.map((tag, ti) => (
                        <span key={ti} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="meta-row" style={{ marginTop: "auto", paddingTop: "4px" }}>
                    <Link href={slide.articleHref} className="btn btn-sm btn-primary">
                      <span>{t("Inspect Article", "Makaleyi İncele")}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                    {slide.externalLink && (
                      <a
                        href={slide.externalLink.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-ghost"
                      >
                        <span>
                          {t(
                            slide.externalLink.labelEn,
                            slide.externalLink.labelTr
                          )}
                        </span>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                <Link
                  href={slide.articleHref}
                  className={`wind-spotlight-art-wrap ${
                    slide.visualMode === "wind" ? "" : "is-cover-photo"
                  }`}
                  aria-label={t(slide.titleEn, slide.titleTr)}
                >
                  {slide.visualMode === "wind" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={
                        theme === "dark"
                          ? "/brand/Ruzgar-Gece.svg"
                          : "/brand/Ruzgar-Acik.svg"
                      }
                      alt=""
                      className="wind-spotlight-art"
                    />
                  ) : (
                    <div className="spotlight-portrait-stage">
                      <div className="spotlight-portrait-frame">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={slide.imageUrl}
                          alt=""
                          className="spotlight-cover-img"
                        />
                        {slide.yearLabel && (
                          <span className="cover-badge-overlay">
                            {slide.yearLabel}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </Link>
              </article>
            ))}
          </div>

          <p className="visually-hidden" role="status" aria-live="polite">
            {announcement}
          </p>

          <div className="spotlight-carousel-footer">
            <div className="spotlight-carousel-controls">
              <button
                type="button"
                className="spotlight-nav-btn"
                onClick={() => handleStep(-1)}
                aria-label={t("Previous article", "Önceki makale")}
              >
                <ArrowLeft size={15} aria-hidden="true" />
              </button>

              <div
                className="spotlight-markers"
                role="group"
                aria-label={t("Choose an article slide", "Makale slaytı seçin")}
              >
                {slides.map((slide, idx) => (
                  <button
                    key={slide.key}
                    type="button"
                    className="spotlight-marker-btn"
                    aria-current={activeIndex === idx ? "true" : undefined}
                    aria-label={t(
                      `Go to article ${idx + 1}`,
                      `${idx + 1}. makaleye git`
                    )}
                    onClick={() => scrollToSlide(idx)}
                  >
                    <span className="spotlight-marker-dot" />
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="spotlight-nav-btn"
                onClick={() => handleStep(1)}
                aria-label={t("Next article", "Sonraki makale")}
              >
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>

            <div className="spotlight-footer-ctas">
              <Link href="/publications" className="btn btn-sm btn-ghost">
                <span>{t("All publications", "Tüm yayınlar")}</span>
              </Link>
              <Link href="/research-programs" className="btn btn-sm btn-primary">
                <span>
                  {t(
                    home.spotlight_all_areas_en || "See all research areas",
                    home.spotlight_all_areas_tr || "Tüm araştırma alanlarını gör"
                  )}
                </span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
