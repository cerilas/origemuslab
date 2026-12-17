"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

const DefaultLangContext = createContext<Lang>("en");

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

function setStoredLang(next: Lang) {
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // ignore
  }
}

function toggleStoredTheme() {
  try {
    const current = readTheme();
    const next: Theme = current === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_STORAGE_KEY, next);
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // ignore
  }
}

export function useLang(): LanguageContextValue {
  const defaultLang = useContext(DefaultLangContext);

  const lang = useSyncExternalStore(
    subscribePrefs,
    () => readLang(defaultLang),
    () => defaultLang
  );

  const theme = useSyncExternalStore(
    subscribePrefs,
    readTheme,
    () => "light" as Theme
  );

  const t = useCallback(
    (en: string, tr: string) => (lang === "tr" ? tr || en : en || tr),
    [lang]
  );

  return {
    lang,
    setLang: setStoredLang,
    theme,
    toggleTheme: toggleStoredTheme,
    t,
  };
}

function DocumentPrefsSync() {
  const { lang, theme } = useLang();

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-origemus", theme);
  }, [lang, theme]);

  return null;
}

export function LanguageProvider({
  children,
  defaultLang = "en",
}: {
  children: React.ReactNode;
  defaultLang?: Lang;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <DefaultLangContext.Provider value={defaultLang}>
        <DocumentPrefsSync />
        {children}
      </DefaultLangContext.Provider>
    </MotionConfig>
  );
}
