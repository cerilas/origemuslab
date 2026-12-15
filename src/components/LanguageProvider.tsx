"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { MotionConfig } from "framer-motion";
import type { Lang } from "@/lib/types";

type Theme = "dark" | "light";

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: Theme;
  toggleTheme: () => void;
  t: (en: string, tr: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const LANG_STORAGE_KEY = "origemus_lang";
const THEME_STORAGE_KEY = "origemus_theme";
const STORE_EVENT = "origemus-prefs-change";

function subscribePrefs(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function readLang(defaultLang: Lang): Lang {
  try {
    const v = localStorage.getItem(LANG_STORAGE_KEY);
    if (v === "en" || v === "tr") return v;
  } catch {
    // ignore
  }
  return defaultLang;
}

function readTheme(): Theme {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    if (v === "light" || v === "dark") return v;
  } catch {
    // ignore
  }
  return "light";
}

export function LanguageProvider({
  children,
  defaultLang = "en",
}: {
  children: React.ReactNode;
  defaultLang?: Lang;
}) {
  const lang = useSyncExternalStore(
    subscribePrefs,
    () => readLang(defaultLang),
    () => defaultLang
  );

  const theme = useSyncExternalStore(
    subscribePrefs,
    () => readTheme(),
    () => "light" as Theme
  );

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("data-theme", theme);
  }, [lang, theme]);

  const setLang = useCallback((next: Lang) => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
      window.dispatchEvent(new Event(STORE_EVENT));
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    try {
      const current = readTheme();
      const next: Theme = current === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_STORAGE_KEY, next);
      window.dispatchEvent(new Event(STORE_EVENT));
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback(
    (en: string, tr: string) => (lang === "tr" ? tr || en : en || tr),
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, theme, toggleTheme, t }),
    [lang, setLang, theme, toggleTheme, t]
  );

  return (
    <MotionConfig reducedMotion="user">
      <LanguageContext.Provider value={value}>
        {children}
      </LanguageContext.Provider>
    </MotionConfig>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLang must be used inside LanguageProvider");
  }
  return ctx;
}
