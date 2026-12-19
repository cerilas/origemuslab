import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { CoursesView } from "@/components/views/CoursesView";
import { listCoursePackages } from "@/lib/course-packages";

export const metadata: Metadata = {
  title: "Courses & Study Modules",
};

async function CoursesContent() {
  await connection();
  const allPublished = await listCoursePackages(false);
  const listed = allPublished.filter((c) => c.is_listed);
  return <CoursesView courses={listed} />;
}

export default function CoursesPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Courses & Modules" />}>
        <CoursesContent />
      </Suspense>
    </SiteShell>
  );
}
