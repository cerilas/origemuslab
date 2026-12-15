import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { PeopleView } from "@/components/views/PeopleView";
import { getPeople, getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "People",
};

async function PeopleContent() {
  const [site, people] = await Promise.all([
    getPublicSiteData(),
    getPeople(false),
  ]);
  return <PeopleView meta={site.pages_meta.people} people={people} />;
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
