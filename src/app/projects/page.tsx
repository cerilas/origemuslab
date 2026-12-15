import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ProjectsView } from "@/components/views/ProjectsView";
import { getProjects, getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "Projects & Demos",
};

async function ProjectsContent() {
  const [site, projects] = await Promise.all([
    getPublicSiteData(),
    getProjects(false),
  ]);
  return <ProjectsView meta={site.pages_meta.projects} projects={projects} />;
}

export default function ProjectsPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Projects & Demos" />}>
        <ProjectsContent />
      </Suspense>
    </SiteShell>
  );
}
