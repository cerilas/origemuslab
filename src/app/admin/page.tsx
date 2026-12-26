import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { getAdminUserFromSession } from "@/lib/auth";
import {
  getContactMessages,
  getHighlights,
  getModelLibraryItems,
  getPeople,
  getProjects,
  getPublicSiteData,
  getPublications,
  getResearchPrograms,
  getTrainingItems,
} from "@/db/queries";
import { listCoursePackages } from "@/lib/course-packages";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import {
  SEED_ABOUT,
  SEED_GLOBAL,
  SEED_HIGHLIGHTS_CONFIG,
  SEED_HOME,
  SEED_PAGES_META,
  SEED_PEOPLE_CONFIG,
} from "@/db/seed-data";

export const metadata: Metadata = {
  title: "Admin Console",
  robots: { index: false, follow: false },
};

async function AdminLoader() {
  await connection();
  const user = await getAdminUserFromSession();

  if (!user) {
    return (
      <AdminDashboard
        initialAuthenticated={false}
        initialUsername=""
        initialUser={null}
        initialSiteData={{
          global: SEED_GLOBAL,
          home: SEED_HOME,
          about: SEED_ABOUT,
          pages_meta: SEED_PAGES_META,
          highlights_config: SEED_HIGHLIGHTS_CONFIG,
          people_config: SEED_PEOPLE_CONFIG,
          latest_highlight: null,
          last_updated: "",
        }}
        initialCounts={{
          programs: 0,
          projects: 0,
          models: 0,
          publications: 0,
          people: 0,
          training: 0,
          highlights: 0,
          courses: 0,
          messagesNew: 0,
        }}
      />
    );
  }

  const [
    siteData,
    programs,
    projects,
    models,
    publications,
    people,
    training,
    highlights,
    courses,
    messages,
  ] = await Promise.all([
    getPublicSiteData(),
    getResearchPrograms(true),
    getProjects(true),
    getModelLibraryItems(true),
    getPublications(true),
    getPeople(true),
    getTrainingItems(true),
    getHighlights(true),
    listCoursePackages(true),
    getContactMessages(),
  ]);

  return (
    <AdminDashboard
      initialAuthenticated={true}
      initialUsername={user.username}
      initialUser={user}
      initialSiteData={siteData}
      initialCounts={{
        programs: programs.length,
        projects: projects.length,
        models: models.length,
        publications: publications.length,
        people: people.length,
        training: training.length,
        highlights: highlights.length,
        courses: courses.length,
        messagesNew: messages.filter((m) => m.status === "new").length,
      }}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<LoadingSkeleton title="Admin Console" />}>
      <AdminLoader />
    </Suspense>
  );
}
