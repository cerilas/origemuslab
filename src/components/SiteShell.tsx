import React, { Suspense } from "react";
import { getSiteShellData } from "@/db/queries";
import { SEED_GLOBAL } from "@/db/seed-data";
import { SiteHeader } from "./SiteHeader";
import { HighlightStrip } from "./HighlightStrip";
import { SiteFooter } from "./SiteFooter";
import { CookieConsent } from "./CookieConsent";
import { AnalyticsTracker } from "./AnalyticsTracker";

async function ShellInner({
  children,
  showHighlightStrip,
}: {
  children: React.ReactNode;
  showHighlightStrip?: boolean;
}) {
  const shell = await getSiteShellData();
  return (
    <>
      <SiteHeader global={shell.global} />
      {showHighlightStrip && <HighlightStrip latest={shell.latest_highlight} />}
      <main>{children}</main>
      <SiteFooter global={shell.global} lastUpdated={shell.last_updated} />
    </>
  );
}

function ShellFallback({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader global={SEED_GLOBAL} />
      <main>{children}</main>
      <SiteFooter global={SEED_GLOBAL} lastUpdated="2025-12-31" />
    </>
  );
}

export function SiteShell({
  children,
  showHighlightStrip = false,
}: {
  children: React.ReactNode;
  showHighlightStrip?: boolean;
}) {
  return (
    <>
      <Suspense fallback={<ShellFallback>{children}</ShellFallback>}>
        <ShellInner showHighlightStrip={showHighlightStrip}>
          {children}
        </ShellInner>
      </Suspense>
      <AnalyticsTracker />
      <CookieConsent />
    </>
  );
}
