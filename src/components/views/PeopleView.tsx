"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useLang } from "@/components/LanguageProvider";
import { PersonAvatar } from "@/components/PersonAvatar";
import type { PageMetaBlock, PersonItem } from "@/lib/types";

export function PeopleView({
  meta,
  people,
}: {
  meta: PageMetaBlock;
  people: PersonItem[];
}) {
  const { t } = useLang();

  const leads = useMemo(
    () => people.filter((p) => p.group_slug === "lead"),
    [people]
  );
  const collaborators = useMemo(
    () => people.filter((p) => p.group_slug === "collaborators"),
    [people]
  );
  const graduates = useMemo(
    () => people.filter((p) => p.group_slug === "graduate"),
    [people]
  );

  const renderLinks = (person: PersonItem) => {
    if (!person.links?.length) return null;
    return (
      <div className="meta-row mt-2">
        {person.links.map((lnk, idx) =>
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
            <Link key={idx} href={lnk.href} className="btn btn-sm">
              {t(lnk.label_en, lnk.label_tr)}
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
          <div className="kicker">RESEARCH CORE & CONTRIBUTORS</div>
          <h1 className="page-title">{t(meta.title_en, meta.title_tr)}</h1>
          <p className="lead-text">{t(meta.intro_en, meta.intro_tr)}</p>

          <div className="chip-nav">
            <a href="#lead" className="chip">
              {t("Founder & Lead", "Kurucu & Liderlik")}
            </a>
            <a href="#collaborators" className="chip">
              {t("Collaborators / Partners", "İşbirlikçileri / Ortaklar")}
            </a>
            <a href="#graduate" className="chip">
              {t("Graduate Contributors", "Lisansüstü Katkılar")}
            </a>
            <a href="#workwithus" className="chip">
              {t("Collaboration", "İşbirliği")}
            </a>
          </div>
        </div>
      </section>

      <section className="page-section" id="lead">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {t("Founder & Lead Researcher", "Kurucu & Baş Araştırmacı")}
            </h2>
            <span className="section-meta">CORE LEADERSHIP</span>
          </div>

          <div style={{ display: "grid", gap: "14px" }}>
            {leads.map((person) => (
              <article key={person.id} className="sci-card person-card">
                <PersonAvatar
                  src={person.image_url}
                  alt={t(person.display_name_en, person.display_name_tr)}
                  name={person.name}
                  className="person-avatar person-avatar-lg"
                />
                <div style={{ minWidth: 0 }}>
                  <h3>{t(person.display_name_en, person.display_name_tr)}</h3>
                  <p className="mono mt-1" style={{ fontSize: "12.5px", color: "var(--accent)" }}>
                    {t(person.role_en, person.role_tr)}
                  </p>
                  <p className="muted" style={{ fontSize: "13.5px" }}>
                    {t(person.affiliation_en, person.affiliation_tr)}
                  </p>
                  <p className="mt-2">{t(person.bio_en, person.bio_tr)}</p>
                  {(person.secondary_bio_en || person.secondary_bio_tr) && (
                    <p className="mt-2">
                      {t(person.secondary_bio_en, person.secondary_bio_tr)}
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
        </div>
      </section>

      <section className="page-section" id="collaborators">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {t(
                meta.box_title_en || "Collaborators & External Partners",
                meta.box_title_tr || "İşbirlikçileri & Dış Ortaklar"
              )}
            </h2>
            <span className="section-meta">{collaborators.length} PROFILES</span>
          </div>
          {(meta.box_text_en || meta.box_text_tr) && (
            <p className="body-text mb-3">
              {t(meta.box_text_en || "", meta.box_text_tr || "")}
            </p>
          )}

          <div className="grid-2 mt-3">
            {collaborators.map((person) => (
              <article key={person.id} className="sci-card person-card">
                <PersonAvatar
                  src={person.image_url}
                  alt={t(person.display_name_en, person.display_name_tr)}
                  name={person.name}
                  isOrg={person.name.toLowerCase().includes("partner")}
                  className="person-avatar"
                />
                <div style={{ minWidth: 0 }}>
                  <h3>{t(person.display_name_en, person.display_name_tr)}</h3>
                  <p className="mono mt-1" style={{ fontSize: "12px", color: "var(--accent)" }}>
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
        </div>
      </section>

      <section className="page-section" id="graduate">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {t("Graduate Contributors", "Lisansüstü Katkı Sağlayanlar")}
            </h2>
            <span className="section-meta">{graduates.length} RESEARCHERS</span>
          </div>
          {(meta.subintro_en || meta.subintro_tr) && (
            <p className="body-text">
              {t(meta.subintro_en || "", meta.subintro_tr || "")}
            </p>
          )}

          <div className="grid-3 mt-3">
            {graduates.map((person) => (
              <article key={person.id} className="sci-card">
                <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
                  <PersonAvatar
                    src={person.image_url}
                    alt={t(person.display_name_en, person.display_name_tr)}
                    name={person.name}
                    className="person-avatar"
                    style={{ width: "64px", height: "64px" }}
                  />
                  <div>
                    <h3>{t(person.display_name_en, person.display_name_tr)}</h3>
                    <p className="mono" style={{ fontSize: "11.5px", color: "var(--accent)" }}>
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
        </div>
      </section>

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
