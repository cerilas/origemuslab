import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { TrainingView } from "@/components/views/TrainingView";
import { getPublicSiteData, getTrainingItems } from "@/db/queries";

export const metadata: Metadata = {
  title: "Training & Consulting",
};

async function TrainingContent() {
  const [site, items] = await Promise.all([
    getPublicSiteData(),
    getTrainingItems(false),
  ]);
  return (
    <TrainingView
      meta={site.pages_meta.training_consulting}
      items={items}
    />
  );
}

export default function TrainingConsultingPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Training & Consulting" />}>
        <TrainingContent />
      </Suspense>
    </SiteShell>
  );
}
