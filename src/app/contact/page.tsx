import { Suspense } from "react";
import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ContactView } from "@/components/views/ContactView";
import { getPublicSiteData } from "@/db/queries";

export const metadata: Metadata = {
  title: "Contact",
};

async function ContactContent() {
  const site = await getPublicSiteData();
  return <ContactView meta={site.pages_meta.contact} global={site.global} />;
}

export default function ContactPage() {
  return (
    <SiteShell>
      <Suspense fallback={<LoadingSkeleton title="Contact" />}>
        <ContactContent />
      </Suspense>
    </SiteShell>
  );
}
