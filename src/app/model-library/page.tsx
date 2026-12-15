import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ModelLibraryView } from "@/components/views/ModelLibraryView";
import { getModelLibraryItems, getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "Model Library",
};

async function ModelLibraryContent() {
  const [site, items] = await Promise.all([
    getPublicSiteData(),
    getModelLibraryItems(false),
  ]);
  return (
    <ModelLibraryView meta={site.pages_meta.model_library} items={items} />
  );
}

export default function ModelLibraryPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Model Library" />}>
        <ModelLibraryContent />
      </Suspense>
    </SiteShell>
  );
}
