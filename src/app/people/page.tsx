import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { PeopleView } from "@/components/views/PeopleView";
import { getPeople, getPublicSiteData, getPublications } from "@/db/queries";

export const metadata: Metadata = {
  title: "People",
};

async function PeopleContent() {
  const [site, people, publications] = await Promise.all([
    getPublicSiteData(),
    getPeople(false),
    getPublications(false),
  ]);
  return (
    <PeopleView
      meta={site.pages_meta.people}
      peopleConfig={site.people_config}
      people={people}
      publications={publications}
    />
  );
}

export default function PeoplePage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="People" />}>
        <PeopleContent />
      </Suspense>
    </SiteShell>
  );
}
