"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  type ConsentState,
  getOrCreateSessionId,
  getOrCreateVisitorId,
  readConsent,
  subscribeConsent,
} from "@/lib/consent";

function getServerConsent(): ConsentState {
  return "unset";
}

export function AnalyticsTracker() {
  const pathname = usePathname() || "/";
  const consent = useSyncExternalStore<ConsentState>(
    subscribeConsent,
    readConsent,
    getServerConsent
  );
  const stateRef = useRef<{
    visitId: number | null;
    sessionId: string;
    visibleMs: number;
    visibleSince: number | null;
  }>({
    visitId: null,
    sessionId: "",
    visibleMs: 0,
    visibleSince: null,
  });

  useEffect(() => {
    if (consent !== "accepted") return;
    if (pathname.startsWith("/admin")) return;

    const visitorId = getOrCreateVisitorId();
    const sessionId = getOrCreateSessionId();
    if (!visitorId || !sessionId) return;

    let cancelled = false;
    stateRef.current = {
      visitId: null,
      sessionId,
      visibleMs: 0,
      visibleSince: document.visibilityState === "visible" ? Date.now() : null,
    };

    const getElapsedSeconds = () => {
      const s = stateRef.current;
      const activeExtra =
        s.visibleSince !== null ? Date.now() - s.visibleSince : 0;
      return Math.max(0, Math.round((s.visibleMs + activeExtra) / 1000));
    };

    const sendBeaconUpdate = (event: "heartbeat" | "leave") => {
      const s = stateRef.current;
      if (!s.visitId) return;
      const payload = JSON.stringify({
        event,
        visitId: s.visitId,
        sessionId: s.sessionId,
        visitorId,
        durationSeconds: getElapsedSeconds(),
      });
      if (event === "leave" && typeof navigator.sendBeacon === "function") {
        const blob = new Blob([payload], { type: "text/plain;charset=UTF-8" });
        navigator.sendBeacon("/api/analytics/track", blob);
        return;
      }
      fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: event === "leave",
      }).catch(() => {});
    };

    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "pageview",
        sessionId,
        visitorId,
        path: pathname,
        referrer: document.referrer || "",
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { tracked?: boolean; visitId?: number } | null) => {
        if (!cancelled && data?.tracked && data.visitId) {
          stateRef.current.visitId = data.visitId;
        }
      })
      .catch(() => {});

    const onVisibilityChange = () => {
      const s = stateRef.current;
      if (document.visibilityState === "hidden") {
        if (s.visibleSince !== null) {
          s.visibleMs += Date.now() - s.visibleSince;
          s.visibleSince = null;
        }
        sendBeaconUpdate("leave");
      } else {
        s.visibleSince = Date.now();
      }
    };

    const onPageHide = () => {
      const s = stateRef.current;
      if (s.visibleSince !== null) {
        s.visibleMs += Date.now() - s.visibleSince;
        s.visibleSince = null;
      }
      sendBeaconUpdate("leave");
    };

    const heartbeatId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        sendBeaconUpdate("heartbeat");
      }
    }, 25000);

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      cancelled = true;
      window.clearInterval(heartbeatId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      if (stateRef.current.visibleSince !== null) {
        stateRef.current.visibleMs += Date.now() - stateRef.current.visibleSince;
        stateRef.current.visibleSince = null;
      }
      sendBeaconUpdate("leave");
    };
  }, [consent, pathname]);

  return null;
}
