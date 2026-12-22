"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpRight, BookOpen, ExternalLink, X } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { PersonAvatar } from "@/components/PersonAvatar";
import {
  extractFromApaCitation,
  isOrganizationPerson,
  personMatchesPublication,
} from "@/lib/author-publications";
import type {
  BilingualLink,
  PageMetaBlock,
  PeopleConfig,
  PeopleGroupDef,
  PersonItem,
  PublicationItem,
} from "@/lib/types";

export function PeopleView({
  meta,
  peopleConfig,
  people,
  publications = [],
}: {
  meta: PageMetaBlock;
  peopleConfig?: PeopleConfig;
  people: PersonItem[];
  publications?: PublicationItem[];
}) {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [groupFilter, setGroupFilter] = useState<string>("all");
  const [localPersonId, setLocalPersonId] = useState<number | null>(null);
  const [hashPersonId, setHashPersonId] = useState<number | null>(null);
  const [dismissedParam, setDismissedParam] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const parsePersonIdFromHash = useCallback((hash: string): number | null => {
    const match = /^#person-(\d+)$/i.exec(hash.trim());
    if (!match) return null;
    const id = Number(match[1]);
    return Number.isFinite(id) ? id : null;
  }, []);

  const paramRaw = searchParams.get("person");
  const urlPersonId = useMemo(() => {
    if (!paramRaw || paramRaw === dismissedParam) return null;
    const id = Number(paramRaw);
    return Number.isFinite(id) && people.some((p) => p.id === id) ? id : null;
  }, [paramRaw, dismissedParam, people]);

  useEffect(() => {
    const syncHash = () => {
      const hashId = parsePersonIdFromHash(window.location.hash);
      if (hashId && people.some((p) => p.id === hashId)) {
        setHashPersonId(hashId);
      }
    };
    const rafId = window.requestAnimationFrame(syncHash);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", syncHash);
    };
  }, [people, parsePersonIdFromHash]);

  const selectedPersonId = localPersonId ?? urlPersonId ?? hashPersonId;

  const openPersonModal = useCallback((id: number) => {
    setLocalPersonId(id);
  }, []);

  const closePersonModal = useCallback(() => {
    setLocalPersonId(null);
    setHashPersonId(null);
    if (paramRaw) {
      setDismissedParam(paramRaw);
      router.replace("/people", { scroll: false });
    } else if (
      typeof window !== "undefined" &&
      window.location.hash.startsWith("#person-")
    ) {
      window.history.replaceState(null, "", "/people");
    }
  }, [paramRaw, router]);

  const selectedPerson = useMemo(
    () => people.find((p) => p.id === selectedPersonId) ?? null,
    [people, selectedPersonId]
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedPerson) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [selectedPerson]);

  const pubsByPersonId = useMemo(() => {
    const map = new Map<number, PublicationItem[]>();
    for (const person of people) {
      if (isOrganizationPerson(person)) {
        map.set(person.id, []);
        continue;
      }
      map.set(
        person.id,
        publications.filter((pub) => personMatchesPublication(person, pub))
      );
    }
    return map;
  }, [people, publications]);

  const pubCountByPersonId = useMemo(() => {
    const map = new Map<number, number>();
    for (const [id, list] of pubsByPersonId.entries()) {
      map.set(id, list.length);
    }
    return map;
  }, [pubsByPersonId]);

  const activeSections = useMemo(() => {
    const configuredGroups: PeopleGroupDef[] =
      peopleConfig?.groups && peopleConfig.groups.length > 0
        ? peopleConfig.groups
        : [
            {
              slug: "lead",
              title_en: "Founder & Lead Researcher",
              title_tr: "Kurucu & Baş Araştırmacı",
              meta_en: "CORE LEADERSHIP",
              meta_tr: "LİDERLİK",
              layout: "featured",
            },
            {
              slug: "collaborators",
              title_en:
                meta.box_title_en || "Collaborators & External Partners",
              title_tr:
                meta.box_title_tr || "İşbirlikçileri & Dış Ortaklar",
              meta_en: "COLLABORATORS",
              meta_tr: "İŞBİRLİKÇİLERİ",
              description_en: meta.box_text_en,
              description_tr: meta.box_text_tr,
              layout: "grid-2",
            },
            {
              slug: "graduate",
              title_en: "Graduate Contributors",
              title_tr: "Lisansüstü Katkı Sağlayanlar",
              meta_en: "GRADUATE RESEARCHERS",
              meta_tr: "LİSANSÜSTÜ",
              description_en: meta.subintro_en,
              description_tr: meta.subintro_tr,
              layout: "grid-3",
            },
          ];

    const knownSlugs = new Set(configuredGroups.map((g) => g.slug));
    const sections: Array<{ group: PeopleGroupDef; members: PersonItem[] }> = [];

    for (const grp of configuredGroups) {
      const members = people.filter((p) => p.group_slug === grp.slug);
      if (members.length > 0) {
        sections.push({ group: grp, members });
      }
    }

    // Group any uncategorized / custom slug entries so no person is ever hidden
    const extraSlugs = Array.from(
      new Set(
        people
          .filter((p) => !knownSlugs.has(p.group_slug))
          .map((p) => p.group_slug || "other")
      )
    );

    for (const slug of extraSlugs) {
      const members = people.filter(
        (p) => (p.group_slug || "other") === slug
      );
      if (members.length > 0) {
        const pretty = slug
          .replace(/[-_]+/g, " ")
          .replace(/\b\w/g, (ch) => ch.toUpperCase());
        sections.push({
          group: {
            slug,
            title_en: pretty,
            title_tr: pretty,
            meta_en: slug.toUpperCase(),
            meta_tr: slug.toUpperCase(),
            layout: "grid-3",
          },
          members,
        });
      }
    }

    return sections;
  }, [people, peopleConfig, meta]);

  const visibleSections = useMemo(() => {
    if (groupFilter === "all") return activeSections;
    return activeSections.filter((s) => s.group.slug === groupFilter);
  }, [activeSections, groupFilter]);

  const isPubLink = (lnk: BilingualLink): boolean => {
    const href = (lnk.href || "").trim().toLowerCase();
    const en = (lnk.label_en || "").trim().toLowerCase();
    const tr = (lnk.label_tr || "").trim().toLowerCase();
    return (
      !lnk.external &&
      (href === "/publications" ||
        href.startsWith("/publications#") ||
        href.startsWith("/publications?") ||
        en === "publications" ||
        tr === "yayınlar")
    );
  };

  const renderLinks = (person: PersonItem) => {
    const isOrg = isOrganizationPerson(person);
    const pubCount = pubCountByPersonId.get(person.id) || 0;
    const authorPubHref = `/publications?author=${person.id}`;

    const rawLinks = person.links || [];
    let hasPublicationButton = false;

    const resolvedLinks = rawLinks.map((lnk) => {
      if (!isOrg && isPubLink(lnk)) {
        hasPublicationButton = true;
        return {
          ...lnk,
          href: authorPubHref,
          external: false,
          isAuthorPub: true,
        };
      }
      return { ...lnk, isAuthorPub: false };
    });

    if (!isOrg && !hasPublicationButton) {
      resolvedLinks.unshift({
        label_en: "Publications",
        label_tr: "Yayınlar",
        href: authorPubHref,
        external: false,
        variant: "secondary",
        isAuthorPub: true,
      });
    }

    if (resolvedLinks.length === 0) return null;

    return (
      <div
        className="meta-row mt-2"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => e.stopPropagation()}
      >
        {resolvedLinks.map((lnk, idx) =>
          lnk.external ? (
            <a
              key={idx}
              href={lnk.href}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-sm btn-ghost"
            >
              <span>{t(lnk.label_en, lnk.label_tr)}</span>
              <ExternalLink size={12} />
            </a>
          ) : (
            <Link
              key={idx}
              href={lnk.href}
              className={`btn btn-sm ${
                lnk.isAuthorPub ? "btn-author-pubs" : ""
              }`}
            >
              {lnk.isAuthorPub && <BookOpen size={12} aria-hidden="true" />}
              <span>
                {lnk.isAuthorPub
                  ? `${t(lnk.label_en || "Publications", lnk.label_tr || "Yayınlar")}${
                      pubCount > 0 ? ` (${pubCount})` : ""
                    }`
                  : t(lnk.label_en, lnk.label_tr)}
              </span>
            </Link>
          )
        )}
      </div>
    );
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <div className="kicker">
            {t(
              peopleConfig?.kicker_en || "RESEARCH CORE & CONTRIBUTORS",
              peopleConfig?.kicker_tr || "ARAŞTIRMA EKİBİ & KATKI SAĞLAYANLAR"
            )}
          </div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>

          <div
            className="chip-nav"
            role="group"
            aria-label={t("Filter team by classification", "Ekip sınıflandırma filtresi")}
          >
            <button
              type="button"
              className={`chip ${groupFilter === "all" ? "is-active" : ""}`}
              aria-pressed={groupFilter === "all"}
              onClick={() => setGroupFilter("all")}
            >
              <span>
                {t("All groups", "Tümü")} ({people.length})
              </span>
            </button>
            {activeSections.map(({ group, members }) => (
              <button
                key={group.slug}
                type="button"
                className={`chip ${
                  groupFilter === group.slug ? "is-active" : ""
                }`}
                aria-pressed={groupFilter === group.slug}
                onClick={() =>
                  setGroupFilter((prev) =>
                    prev === group.slug ? "all" : group.slug
                  )
                }
              >
                <span>
                  {t(group.title_en, group.title_tr)} ({members.length})
                </span>
              </button>
            ))}
            {(meta.closing_text_en || meta.closing_text_tr) && (
              <a href="#workwithus" className="chip">
                {t("Collaboration", "İşbirliği")}
              </a>
            )}
          </div>
        </div>
      </section>

      {visibleSections.map(({ group, members }) => (
        <section
          key={group.slug}
          className="page-section"
          id={group.slug}
        >
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">
                {t(group.title_en, group.title_tr)}
              </h2>
              <span className="section-meta">
                {t(
                  group.meta_en || `${members.length} PROFILES`,
                  group.meta_tr || `${members.length} KİŞİ`
                )}{" "}
                · {members.length}
              </span>
            </div>

            {(group.description_en || group.description_tr) && (
              <p className="body-text mb-3">
                {t(group.description_en || "", group.description_tr || "")}
              </p>
            )}

            {group.layout === "featured" ? (
              <div style={{ display: "grid", gap: "14px" }}>
                {members.map((person) => (
                  <article
                    key={person.id}
                    id={`person-${person.id}`}
                    className="sci-card person-card person-anchor-target person-card-clickable"
                    role="button"
                    tabIndex={0}
                    aria-label={t(
                      `Open profile for ${person.display_name_en}`,
                      `${person.display_name_tr} profilini aç`
                    )}
                    onClick={() => openPersonModal(person.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openPersonModal(person.id);
                      }
                    }}
                  >
                    <PersonAvatar
                      src={person.image_url}
                      alt={t(person.display_name_en, person.display_name_tr)}
                      name={person.name}
                      isOrg={isOrganizationPerson(person)}
                      className="person-avatar person-avatar-lg"
                    />
                    <div style={{ minWidth: 0 }}>
                      <h3>
                        {t(person.display_name_en, person.display_name_tr)}
                      </h3>
                      <p
                        className="mono mt-1"
                        style={{ fontSize: "12.5px", color: "var(--accent)" }}
                      >
                        {t(person.role_en, person.role_tr)}
                      </p>
                      <p className="muted" style={{ fontSize: "13.5px" }}>
                        {t(person.affiliation_en, person.affiliation_tr)}
                      </p>
                      <p className="mt-2">{t(person.bio_en, person.bio_tr)}</p>
                      {(person.secondary_bio_en || person.secondary_bio_tr) && (
                        <p className="mt-2">
                          {t(
                            person.secondary_bio_en,
                            person.secondary_bio_tr
                          )}
                        </p>
                      )}
                      {(person.keywords_en || person.keywords_tr) && (
                        <p className="mt-2" style={{ fontSize: "13px" }}>
                          <strong>
                            {t("Core interests:", "Temel ilgi alanları:")}
                          </strong>{" "}
                          {t(person.keywords_en, person.keywords_tr)}
                        </p>
                      )}
                      {renderLinks(person)}
                    </div>
                  </article>
                ))}
              </div>
            ) : group.layout === "grid-2" ? (
              <div className="grid-2 mt-3">
                {members.map((person) => (
                  <article
                    key={person.id}
                    id={`person-${person.id}`}
                    className="sci-card person-card person-anchor-target person-card-clickable"
                    role="button"
                    tabIndex={0}
                    aria-label={t(
                      `Open profile for ${person.display_name_en}`,
                      `${person.display_name_tr} profilini aç`
                    )}
                    onClick={() => openPersonModal(person.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openPersonModal(person.id);
                      }
                    }}
                  >
                    <PersonAvatar
                      src={person.image_url}
                      alt={t(person.display_name_en, person.display_name_tr)}
                      name={person.name}
                      isOrg={isOrganizationPerson(person)}
                      className="person-avatar"
                    />
                    <div style={{ minWidth: 0 }}>
                      <h3>
                        {t(person.display_name_en, person.display_name_tr)}
                      </h3>
                      <p
                        className="mono mt-1"
                        style={{ fontSize: "12px", color: "var(--accent)" }}
                      >
                        {t(person.role_en, person.role_tr)}
                      </p>
                      <p className="muted" style={{ fontSize: "13px" }}>
                        {t(person.affiliation_en, person.affiliation_tr)}
                      </p>
                      <p className="mt-2">{t(person.bio_en, person.bio_tr)}</p>
                      {(person.keywords_en || person.keywords_tr) && (
                        <p className="muted mt-2" style={{ fontSize: "12.5px" }}>
                          {t(person.keywords_en, person.keywords_tr)}
                        </p>
                      )}
                      {renderLinks(person)}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid-3 mt-3">
                {members.map((person) => (
                  <article
                    key={person.id}
                    id={`person-${person.id}`}
                    className="sci-card person-anchor-target person-card-clickable"
                    role="button"
                    tabIndex={0}
                    aria-label={t(
                      `Open profile for ${person.display_name_en}`,
                      `${person.display_name_tr} profilini aç`
                    )}
                    onClick={() => openPersonModal(person.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openPersonModal(person.id);
                      }
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "12px",
                        alignItems: "center",
                      }}
                    >
                      <PersonAvatar
                        src={person.image_url}
                        alt={t(person.display_name_en, person.display_name_tr)}
                        name={person.name}
                        isOrg={isOrganizationPerson(person)}
                        className="person-avatar"
                        style={{ width: "64px", height: "64px" }}
                      />
                      <div style={{ minWidth: 0 }}>
                        <h3>
                          {t(person.display_name_en, person.display_name_tr)}
                        </h3>
                        <p
                          className="mono"
                          style={{
                            fontSize: "11.5px",
                            color: "var(--accent)",
                          }}
                        >
                          {t(person.role_en, person.role_tr)}
                        </p>
                      </div>
                    </div>
                    <p className="muted" style={{ fontSize: "13px" }}>
                      {t(person.affiliation_en, person.affiliation_tr)}
                    </p>
                    <p>{t(person.bio_en, person.bio_tr)}</p>
                    {(person.keywords_en || person.keywords_tr) && (
                      <p className="muted" style={{ fontSize: "12.5px" }}>
                        {t(person.keywords_en, person.keywords_tr)}
                      </p>
                    )}
                    {renderLinks(person)}
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      ))}

      {(meta.closing_text_en || meta.closing_text_tr) && (
        <section className="page-section" id="workwithus">
          <div className="container">
            <div className="sci-card">
              <span className="sci-code">OPEN COLLABORATION</span>
              <h3>
                {t(
                  meta.closing_title_en || "Collaboration",
                  meta.closing_title_tr || "İşbirliği"
                )}
              </h3>
              <p>
                {t(meta.closing_text_en || "", meta.closing_text_tr || "")}
              </p>
              <div className="meta-row mt-2">
                <Link href="/contact" className="btn btn-sm btn-primary">
                  {t("Go to Contact", "İletişim")}
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <dialog
        ref={dialogRef}
        className="admin-dialog person-modal-dialog"
        aria-labelledby="person-modal-title"
        onCancel={(e) => {
          e.preventDefault();
          closePersonModal();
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
            closePersonModal();
          }
        }}
      >
        {selectedPerson && (() => {
          const personPubs = pubsByPersonId.get(selectedPerson.id) || [];
          const groupInfo = activeSections.find(
            (s) => s.group.slug === selectedPerson.group_slug
          )?.group;

          return (
            <>
              <div className="admin-dialog-head">
                <span className="badge badge-accent mono">
                  {groupInfo
                    ? t(
                        groupInfo.meta_en || groupInfo.title_en,
                        groupInfo.meta_tr || groupInfo.title_tr
                      )
                    : selectedPerson.group_slug.toUpperCase()}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={closePersonModal}
                  aria-label={t("Close profile modal", "Profil penceresini kapat")}
                >
                  <X size={16} />
                </button>
              </div>

              <div className="admin-dialog-body">
                <div className="person-modal-header">
                  <PersonAvatar
                    src={selectedPerson.image_url}
                    alt={t(
                      selectedPerson.display_name_en,
                      selectedPerson.display_name_tr
                    )}
                    name={selectedPerson.name}
                    isOrg={isOrganizationPerson(selectedPerson)}
                    className="person-avatar person-avatar-lg"
                  />
                  <div className="person-modal-identity">
                    <h2 id="person-modal-title" className="person-modal-name">
                      {t(
                        selectedPerson.display_name_en,
                        selectedPerson.display_name_tr
                      )}
                    </h2>
                    <p className="person-modal-role mono">
                      {t(selectedPerson.role_en, selectedPerson.role_tr)}
                    </p>
                    {(selectedPerson.affiliation_en ||
                      selectedPerson.affiliation_tr) && (
                      <p className="muted person-modal-affil">
                        {t(
                          selectedPerson.affiliation_en,
                          selectedPerson.affiliation_tr
                        )}
                      </p>
                    )}
                  </div>
                </div>

                {(selectedPerson.bio_en || selectedPerson.bio_tr) && (
                  <p className="body-text">
                    {t(selectedPerson.bio_en, selectedPerson.bio_tr)}
                  </p>
                )}

                {(selectedPerson.secondary_bio_en ||
                  selectedPerson.secondary_bio_tr) && (
                  <p className="body-text">
                    {t(
                      selectedPerson.secondary_bio_en,
                      selectedPerson.secondary_bio_tr
                    )}
                  </p>
                )}

                {(selectedPerson.keywords_en || selectedPerson.keywords_tr) && (
                  <div className="person-modal-keywords">
                    <strong className="mono" style={{ fontSize: "11.5px" }}>
                      {t("CORE INTERESTS", "TEMEL İLGİ ALANLARI")}
                    </strong>
                    <p className="muted" style={{ fontSize: "13.5px", marginTop: "4px" }}>
                      {t(selectedPerson.keywords_en, selectedPerson.keywords_tr)}
                    </p>
                  </div>
                )}

                {personPubs.length > 0 && (
                  <div className="person-modal-pubs">
                    <div className="person-modal-pubs-head">
                      <span className="mono" style={{ fontSize: "11.5px", fontWeight: 700 }}>
                        {t(
                          `SELECTED PUBLICATIONS (${personPubs.length})`,
                          `SEÇİLİ YAYINLAR (${personPubs.length})`
                        )}
                      </span>
                      <Link
                        href={`/publications?author=${selectedPerson.id}`}
                        className="person-modal-all-pubs mono"
                      >
                        <span>{t("Filter all", "Tümünü gör")}</span>
                        <ArrowUpRight size={12} />
                      </Link>
                    </div>
                    <div className="person-modal-pubs-list">
                      {personPubs.slice(0, 4).map((pub) => {
                        const parsed = extractFromApaCitation(
                          t(pub.citation_en, pub.citation_tr || pub.citation_en),
                          pub.year
                        );
                        return (
                          <Link
                            key={pub.id}
                            href={`/publications/${pub.id}`}
                            className="person-modal-pub-item"
                          >
                            <span className="person-modal-pub-year mono">
                              {pub.year}
                            </span>
                            <span className="person-modal-pub-title">
                              {parsed.title ||
                                t(pub.citation_en, pub.citation_tr || pub.citation_en)}
                            </span>
                            <ArrowUpRight size={13} className="person-modal-pub-arrow" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}

                {renderLinks(selectedPerson)}
              </div>

              <div className="admin-dialog-foot">
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={closePersonModal}
                >
                  {t("Close", "Kapat")}
                </button>
              </div>
            </>
          );
        })()}
      </dialog>
    </>
  );
}
