import React, { Suspense } from "react";
import Link from "next/link";
import { getSiteShellData } from "@/db/queries";
import { SEED_GLOBAL } from "@/db/seed-data";
import { OrigemusLogo, OrigemusWordmark } from "./OrigemusLogo";
import { SiteHeader } from "./SiteHeader";
import { HighlightStrip } from "./HighlightStrip";
import { SiteFooter } from "./SiteFooter";
import { CookieConsent } from "./CookieConsent";
import { AnalyticsTracker } from "./AnalyticsTracker";
import { HashScrollManager } from "./HashScrollManager";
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
        courseCategories={shell.course_categories}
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
      <header className="site-header">
        <div className="header-inner">
          <Link
            className="logo-area"
            href="/"
            aria-label="Origemus Decision Lab Home"
          >
            <OrigemusWordmark width={186} className="header-wordmark" />
            <OrigemusLogo size={34} className="header-emblem-compact" />
          </Link>
        </div>
      </header>
      <main>{children}</main>
      <SiteFooter global={SEED_GLOBAL} lastUpdated="2026-12-19" />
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
      <Suspense fallback={null}>
        <HashScrollManager />
        <AnalyticsTracker />
      </Suspense>
      <CookieConsent />
    </>
  );
}
