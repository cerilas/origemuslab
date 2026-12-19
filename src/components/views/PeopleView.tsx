"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { PersonAvatar } from "@/components/PersonAvatar";
import {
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
  const [groupFilter, setGroupFilter] = useState<string>("all");

  const pubCountByPersonId = useMemo(() => {
    const map = new Map<number, number>();
    for (const person of people) {
      if (isOrganizationPerson(person)) {
        map.set(person.id, 0);
        continue;
      }
      let count = 0;
      for (const pub of publications) {
        if (personMatchesPublication(person, pub)) {
          count += 1;
        }
      }
      map.set(person.id, count);
    }
    return map;
  }, [people, publications]);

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
      <div className="meta-row mt-2">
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
                    className="sci-card person-card person-anchor-target"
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
                    className="sci-card person-card person-anchor-target"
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
                    className="sci-card person-anchor-target"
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
    </>
  );
}
