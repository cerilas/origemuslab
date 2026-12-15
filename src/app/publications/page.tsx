import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { PublicationsView } from "@/components/views/PublicationsView";
import { getPublicSiteData, getPublications } from "@/db/queries";

export const metadata: Metadata = {
  title: "Publications",
};

async function PublicationsContent() {
  const [site, publications] = await Promise.all([
    getPublicSiteData(),
    getPublications(false),
  ]);
  return (
    <PublicationsView
      meta={site.pages_meta.publications}
      publications={publications}
    />
  );
}

export default function PublicationsPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Publications" />}>
        <PublicationsContent />
      </Suspense>
    </SiteShell>
  );
}
