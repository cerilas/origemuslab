import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { AboutView } from "@/components/views/AboutView";
import { getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "About Origemus",
};

async function AboutContent() {
  const data = await getPublicSiteData();
  return <AboutView about={data.about} />;
}

export default function AboutPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="About Origemus" />}>
        <AboutContent />
      </Suspense>
    </SiteShell>
  );
}
