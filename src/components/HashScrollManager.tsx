"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function HashScrollManager() {
  const pathname = usePathname();

  useEffect(() => {
    let observer: MutationObserver | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let highlightTimer: ReturnType<typeof setTimeout> | null = null;
    let lastScrolledHash = "";

    const scrollToHash = (force = false) => {
      const rawHash = window.location.hash;
      if (!rawHash || rawHash.length < 2) return true;
      const targetId = decodeURIComponent(rawHash.slice(1));
      const el = document.getElementById(targetId);
      if (!el) return false;

      if (!force && lastScrolledHash === `${pathname}#${targetId}`) {
        return true;
      }
      lastScrolledHash = `${pathname}#${targetId}`;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      requestAnimationFrame(() => {
        el.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
        el.classList.add("hash-target-flash");
        if (highlightTimer) clearTimeout(highlightTimer);
        highlightTimer = setTimeout(() => {
          el.classList.remove("hash-target-flash");
        }, 1600);
      });

      return true;
    };

    const startWatching = (force = false) => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      if (scrollToHash(force)) return;

      observer = new MutationObserver(() => {
        if (scrollToHash(force)) {
          observer?.disconnect();
          observer = null;
          if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutId = null;
          }
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      timeoutId = setTimeout(() => {
        observer?.disconnect();
        observer = null;
      }, 4500);
    };

    startWatching(false);

    const onHashChange = () => {
      lastScrolledHash = "";
      startWatching(true);
    };

    window.addEventListener("hashchange", onHashChange);
    return () => {
      window.removeEventListener("hashchange", onHashChange);
      if (observer) observer.disconnect();
      if (timeoutId) clearTimeout(timeoutId);
      if (highlightTimer) clearTimeout(highlightTimer);
    };
  }, [pathname]);

  return null;
}
