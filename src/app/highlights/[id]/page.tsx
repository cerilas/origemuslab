import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { HighlightDetailView } from "@/components/views/HighlightDetailView";
import {
  getHighlightById,
  getHighlights,
  getPublicSiteData,
} from "@/db/queries";

async function HighlightDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idStr } = await params;
  const id = Number(idStr);
  if (!Number.isInteger(id)) {
    notFound();
  }

  const [site, item, allHighlights] = await Promise.all([
    getPublicSiteData(),
    getHighlightById(id, false),
    getHighlights(false),
  ]);

  if (!item) {
    notFound();
  }

  const related = allHighlights.filter((h) => h.id !== item.id).slice(0, 2);

  return (
    <HighlightDetailView
      item={item}
      related={related}
      config={site.highlights_config}
      navTitle={{
        en: site.pages_meta.highlights.title_en,
        tr: site.pages_meta.highlights.title_tr,
      }}
    />
  );
}

export default function HighlightDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton />}>
        <HighlightDetailContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
