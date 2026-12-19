import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { PublicationDetailView } from "@/components/views/PublicationDetailView";
import {
  getPeople,
  getPublicationById,
  getPublications,
} from "@/db/queries";

async function PublicationDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) {
    notFound();
  }

  const [publication, people, allPublications] = await Promise.all([
    getPublicationById(id, false),
    getPeople(false),
    getPublications(false),
  ]);

  if (!publication) {
    notFound();
  }

  const related = allPublications
    .filter((p) => p.id !== publication.id)
    .slice(0, 2);

  return (
    <PublicationDetailView
      publication={publication}
      people={people}
      related={related}
    />
  );
}

export default function PublicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton />}>
        <PublicationDetailContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
