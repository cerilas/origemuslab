import React, { Suspense } from "react";
import { getSiteShellData } from "@/db/queries";
import { SEED_GLOBAL } from "@/db/seed-data";
import { SiteHeader } from "./SiteHeader";
import { HighlightStrip } from "./HighlightStrip";
import { SiteFooter } from "./SiteFooter";
import { CookieConsent } from "./CookieConsent";
import { AnalyticsTracker } from "./AnalyticsTracker";
import { OrigemusSplash, SplashPreferenceSync } from "./OrigemusSplash";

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
      <SplashPreferenceSync enabled={shell.global.splash_enabled !== false} />
      <SiteHeader
        global={shell.global}
        highlightsNav={shell.highlights_nav}
      />
      {showHighlightStrip && (
        <HighlightStrip
          latest={shell.latest_highlight}
          config={shell.highlights_config}
        />
      )}
      <main>{children}</main>
      <SiteFooter
        global={shell.global}
        lastUpdated={shell.last_updated}
        highlightsNav={shell.highlights_nav}
      />
    </>
  );
}

function ShellFallback({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader global={SEED_GLOBAL} />
      <main>{children}</main>
      <SiteFooter global={SEED_GLOBAL} lastUpdated="2026-12-17" />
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
      <OrigemusSplash />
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
