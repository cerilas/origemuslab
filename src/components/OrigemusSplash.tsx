"use client";

import React, { useCallback, useEffect, useId, useState } from "react";
import { useLang } from "./LanguageProvider";
import { OrigemusRevealSvg } from "./OrigemusLogo";

let splashShownInMemory = false;

export const SPLASH_DISABLED_STORAGE_KEY = "origemus_splash_disabled";
const SPLASH_DISABLE_EVENT = "origemus-splash-disable";

export function OrigemusSplash() {
  const { t } = useLang();
  const maskId = `ogSplashRing_${useId().replace(/:/g, "")}`;
  const [phase, setPhase] = useState<"playing" | "leaving" | "done">(() =>
    splashShownInMemory ? "done" : "playing"
  );

  const dismissSplash = useCallback(() => {
    splashShownInMemory = true;
    setPhase((prev) => (prev === "playing" ? "leaving" : prev));
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    let disabledBySetting = false;
    try {
      disabledBySetting =
        document.documentElement.getAttribute("data-splash") === "off" ||
        localStorage.getItem(SPLASH_DISABLED_STORAGE_KEY) === "1";
    } catch {
      // ignore
    }

    if (disabledBySetting) {
      splashShownInMemory = true;
      const immediateTimer = setTimeout(() => setPhase("done"), 0);
      return () => clearTimeout(immediateTimer);
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const holdMs = reducedMotion ? 550 : 2550;

    const leaveTimer = setTimeout(() => {
      splashShownInMemory = true;
      setPhase("leaving");
    }, holdMs);

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        dismissSplash();
      }
    };

    const onForceDisable = () => {
      splashShownInMemory = true;
      setPhase("done");
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(SPLASH_DISABLE_EVENT, onForceDisable);

    return () => {
      clearTimeout(leaveTimer);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(SPLASH_DISABLE_EVENT, onForceDisable);
    };
  }, [phase, dismissSplash]);

  useEffect(() => {
    if (phase !== "leaving") return;
    splashShownInMemory = true;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const exitMs = reducedMotion ? 240 : 460;

    const doneTimer = setTimeout(() => {
      setPhase("done");
    }, exitMs);

    return () => clearTimeout(doneTimer);
  }, [phase]);

  if (phase === "done") return null;

  return (
    <div
      id="og-splash"
      className={`og-splash${phase === "leaving" ? " is-leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Origemus Decision Lab"
      onClick={dismissSplash}
    >
      <div className="og-splash-contours" aria-hidden="true" />

      <div className="og-splash-stage">
        <OrigemusRevealSvg
          maskId={maskId}
          className="og-splash-logo"
          showSeedHalo
        />

        <p className="og-splash-motto">
          {t(
            "Open Systems. Finite Resources. Better Decisions.",
            "Açık Sistemler. Sınırlı Kaynaklar. Daha İyi Kararlar."
          )}
        </p>

        <div className="og-splash-bar" aria-hidden="true">
          <div className="og-splash-bar-fill" />
        </div>
      </div>

      <button
        type="button"
        className="og-splash-skip"
        onClick={(e) => {
          e.stopPropagation();
          dismissSplash();
        }}
      >
        {t("Skip", "Geç")}
      </button>
    </div>
  );
}

export function SplashPreferenceSync({ enabled }: { enabled: boolean }) {
  useEffect(() => {
    try {
      if (!enabled) {
        localStorage.setItem(SPLASH_DISABLED_STORAGE_KEY, "1");
        document.documentElement.setAttribute("data-splash", "off");
        window.dispatchEvent(new Event(SPLASH_DISABLE_EVENT));
      } else {
        localStorage.removeItem(SPLASH_DISABLED_STORAGE_KEY);
        document.documentElement.removeAttribute("data-splash");
      }
    } catch {
      // ignore
    }
  }, [enabled]);

  return null;
}
