import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "zh" | "en";

const LANG_KEY = "bluelock_lang";

export function detectInitialLang(): Lang {
  if (typeof window === "undefined") return "zh";
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "zh" || param === "en") return param;
  const saved = window.localStorage.getItem(LANG_KEY) || window.localStorage.getItem("nav-language");
  if (saved === "zh" || saved === "en") return saved;
  return /^zh/i.test(window.navigator.language) ? "zh" : "en";
}

interface I18nValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: (zh: string, en: string) => string;
}

const I18nContext = createContext<I18nValue>({
  lang: "zh",
  setLang: () => {},
  t: (zh) => zh,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectInitialLang);

  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANG_KEY, next);
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    document.title =
      lang === "en"
        ? "BlueLock — Bluetooth Proximity Screen Lock"
        : "BlueLock — iPhone 蓝牙离身自动锁屏控制台";
  }, [lang]);

  const t = (zh: string, en: string) => (lang === "en" ? en : zh);

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
