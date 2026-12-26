"use client";

import React, { useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, BookOpen, FileCode2, Layers } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { defaultTrainingCover } from "@/lib/default-covers";
import type { CoursePackageItem } from "@/lib/types";

export function CoursesView({ courses }: { courses: CoursePackageItem[] }) {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = (searchParams.get("category") || "").trim();

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const c of courses) {
      const cat = (c.category || "Courses").trim() || "Courses";
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    if (!activeCategory) return courses;
    return courses.filter(
      (c) =>
        ((c.category || "Courses").trim() || "Courses").toLowerCase() ===
        activeCategory.toLowerCase()
    );
  }, [courses, activeCategory]);

  const groupedSections = useMemo(() => {
    if (activeCategory) {
      return [
        {
          category:
            categories.find(
              (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
            )?.name || activeCategory,
          items: filteredCourses,
        },
      ];
    }
    const map = new Map<string, CoursePackageItem[]>();
    for (const c of courses) {
      const cat = (c.category || "Courses").trim() || "Courses";
      const list = map.get(cat) || [];
      list.push(c);
      map.set(cat, list);
    }
    return Array.from(map.entries()).map(([category, items]) => ({
      category,
      items,
    }));
  }, [activeCategory, categories, courses, filteredCourses]);

  const selectCategory = (cat: string | null) => {
    if (!cat) {
      router.push("/courses", { scroll: false });
    } else {
      router.push(`/courses?category=${encodeURIComponent(cat)}`, {
        scroll: false,
      });
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">
            {t(
              "INTERACTIVE COURSEWARE & STUDY MODULES",
              "ETKİLEŞİMLİ DERS MODÜLLERİ & ÇALIŞMA PORTALLARI"
            )}
          </div>
          <h1 className="page-title">
            {t("Courses & Study Modules", "Dersler & Çalışma Modülleri")}
          </h1>
          <p className="lead-text">
            {t(
              "Interactive web modules, weekly practice sets, simulation labs, and lecture resources prepared for university courses.",
              "Dersler kapsamında hazırlanan etkileşimli web modülleri, haftalık çalışma ve sınav pratiği portalları, simülasyon laboratuvarları ve ders materyalleri."
            )}
          </p>

          {categories.length > 0 && (
            <div
              className="chip-nav"
              role="group"
              aria-label={t("Course category filter", "Ders kategorisi filtresi")}
            >
              <button
                type="button"
                className={`chip ${!activeCategory ? "is-active" : ""}`}
                aria-pressed={!activeCategory}
                onClick={() => selectCategory(null)}
              >
                <span>
                  {t("All", "Tümü")} ({courses.length})
                </span>
              </button>
              {categories.map((cat) => {
                const isSelected =
                  activeCategory.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.name}
                    type="button"
                    className={`chip ${isSelected ? "is-active" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => selectCategory(isSelected ? null : cat.name)}
                  >
                    <span>
                      {cat.name} ({cat.count})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {filteredCourses.length === 0 ? (
        <section className="page-section">
          <div className="container">
            <div className="callout-note">
              {t(
                "No public course modules are currently listed in this category.",
                "Bu kategoride şu anda listelenmiş açık ders modülü bulunmuyor."
              )}
            </div>
          </div>
        </section>
      ) : (
        groupedSections.map((section) => (
          <section key={section.category} className="page-section">
            <div className="container">
              {(categories.length > 1 || activeCategory) && (
                <div className="section-header">
                  <h2 className="section-title">{section.category}</h2>
                  <span className="section-meta mono">
                    {section.items.length} {t("MODULES", "MODÜL")}
                  </span>
                </div>
              )}

              <div className="grid-2">
                {section.items.map((course) => {
                  const cover =
                    course.cover_image || defaultTrainingCover("training");
                  return (
                    <article key={course.id} className="sci-card cover-card">
                      <a
                        href={`/${course.slug}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cover-media"
                        style={{ display: "block" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cover}
                          alt={t(course.title_en, course.title_tr)}
                          className="cover-img"
                          loading="lazy"
                        />
                      </a>

                      <div className="cover-body">
                        <div
                          className="meta-row"
                          style={{ justifyContent: "space-between" }}
                        >
                          <div className="meta-row">
                            {course.course_code && (
                              <span className="badge badge-accent mono">
                                {course.course_code}
                              </span>
                            )}
                            <span className="badge">
                              {course.category || "Courses"}
                            </span>
                            {(course.term_en || course.term_tr) && (
                              <span className="badge">
                                {t(
                                  course.term_en || course.term_tr,
                                  course.term_tr || course.term_en
                                )}
                              </span>
                            )}
                            {course.members_only && (
                              <span className="badge badge-accent mono">
                                {t("MEMBERS ONLY", "ÜYELERE ÖZEL")}
                              </span>
                            )}
                          </div>
                          <span className="mono muted" style={{ fontSize: "12px" }}>
                            /{course.slug}
                          </span>
                        </div>

                        <h3>{t(course.title_en, course.title_tr)}</h3>

                        {(course.description_en || course.description_tr) && (
                          <p>{t(course.description_en, course.description_tr)}</p>
                        )}

                        <div
                          className="meta-row muted"
                          style={{ fontSize: "12px" }}
                        >
                          <span className="badge">
                            <Layers size={11} aria-hidden="true" />
                            <span>
                              {course.validation_report?.counts?.htmlFiles || 1}{" "}
                              {t("interactive pages", "etkileşimli sayfa")}
                            </span>
                          </span>
                          {course.validation_report?.counts?.pdfAndDocFiles > 0 && (
                            <span className="badge">
                              <BookOpen size={11} aria-hidden="true" />
                              <span>
                                {course.validation_report.counts.pdfAndDocFiles}{" "}
                                {t("slides / PDFs", "slayt / PDF")}
                              </span>
                            </span>
                          )}
                          <span className="badge">
                            <FileCode2 size={11} aria-hidden="true" />
                            <span>
                              {course.file_count} {t("files", "dosya")}
                            </span>
                          </span>
                        </div>

                        <div
                          className="meta-row mt-2"
                          style={{ marginTop: "auto" }}
                        >
                          <a
                            href={`/${course.slug}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-primary"
                          >
                            <span>
                              {t("Open Course Portal", "Ders Portalını Aç")}
                            </span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        ))
      )}
    </>
  );
}
