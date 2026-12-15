import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ResearchProgramsView } from "@/components/views/ResearchProgramsView";
import { getPublicSiteData, getResearchPrograms } from "@/db/queries";

export const metadata: Metadata = {
  title: "Research Programs",
};

async function ProgramsContent() {
  const [site, programs] = await Promise.all([
    getPublicSiteData(),
    getResearchPrograms(false),
  ]);
  return (
    <ResearchProgramsView
      meta={site.pages_meta.research_programs}
      programs={programs}
    />
  );
}

export default function ResearchProgramsPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Research Programs" />}>
        <ProgramsContent />
      </Suspense>
    </SiteShell>
  );
}
