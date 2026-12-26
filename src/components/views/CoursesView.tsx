"use client";

import React from "react";
import { ArrowUpRight, BookOpen, FileCode2, Layers } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { defaultTrainingCover } from "@/lib/default-covers";
import type { CoursePackageItem } from "@/lib/types";

export function CoursesView({ courses }: { courses: CoursePackageItem[] }) {
  const { t } = useLang();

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
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          {courses.length === 0 ? (
            <div className="callout-note">
              {t(
                "No public course modules are currently listed.",
                "Şu anda listelenmiş açık ders modülü bulunmuyor."
              )}
            </div>
          ) : (
            <div className="grid-2">
              {courses.map((course) => {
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
                      />
                      <span className="cover-badge-overlay">
                        {course.course_code || `/${course.slug}`}
                      </span>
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
          )}
        </div>
      </section>
    </>
  );
}
