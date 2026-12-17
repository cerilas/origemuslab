import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { HighlightsView } from "@/components/views/HighlightsView";
import { getHighlights, getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "Highlights",
};

async function HighlightsContent() {
  const [site, highlights] = await Promise.all([
    getPublicSiteData(),
    getHighlights(false),
  ]);
  return (
    <HighlightsView
      meta={site.pages_meta.highlights}
      config={site.highlights_config}
      highlights={highlights}
    />
  );
}

export default function HighlightsPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Highlights" />}>
        <HighlightsContent />
      </Suspense>
    </SiteShell>
  );
}
