import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { AboutView } from "@/components/views/AboutView";
import { getLiveSiteCounts, getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "About Origemus",
};

async function AboutContent() {
  const data = await getPublicSiteData();
  const liveCounts = await getLiveSiteCounts(data.last_updated);
  return <AboutView about={data.about} liveCounts={liveCounts} />;
}

export default function AboutPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Origemus" />}>
        <AboutContent />
      </Suspense>
    </SiteShell>
  );
}
