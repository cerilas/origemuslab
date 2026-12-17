import { Suspense } from "react";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { HomeView } from "@/components/views/HomeView";
import {
  getHighlights,
  getPeople,
  getProjects,
  getPublicSiteData,
  getPublications,
} from "@/db/queries";

async function HomeContent() {
  const [data, highlights, publications, projects, people] = await Promise.all([
    getPublicSiteData(),
    getHighlights(false),
    getPublications(false),
    getProjects(false),
    getPeople(false),
  ]);

  return (
    <HomeView
      home={data.home}
      highlightsConfig={data.highlights_config}
      highlights={highlights}
      publications={publications}
      projects={projects}
      people={people}
    />
  );
}

export default function HomePage() {
  return (
    <SiteShell showHighlightStrip>
      <Suspense fallback={<LoadingSkeleton title="Origemus" />}>
        <HomeContent />
      </Suspense>
    </SiteShell>
  );
}
