"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { dictionary } from "./dictionary";

const LANGUAGE_KEY = "cyber-chautari-language";
const LANGUAGE_EVENT = "cyber-chautari-language-change";

const LanguageContext = createContext({
  lang: "ne",
  setLang: () => {},
  t: (key) => dictionary.ne[key] || key,
});

export function LanguageProvider({ children, initialLocale = "ne" }) {
  const [lang, setLangState] = useState(initialLocale);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = "ne";
    window.localStorage.setItem(LANGUAGE_KEY, saved);
    document.cookie = `${LANGUAGE_KEY}=${saved}; path=/; max-age=31536000; samesite=lax`;
    setLangState(saved);
    setMounted(true);
    document.documentElement.lang = saved;
    document.documentElement.dataset.language = saved;

    function syncLanguage(event) {
      if (event.type === "storage" && event.key && event.key !== LANGUAGE_KEY) {
        return;
      }
      const next =
        window.localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "ne";
      setLangState(next);
      document.documentElement.lang = next;
      document.documentElement.dataset.language = next;
    }

    window.addEventListener("storage", syncLanguage);
    window.addEventListener(LANGUAGE_EVENT, syncLanguage);
    return () => {
      window.removeEventListener("storage", syncLanguage);
      window.removeEventListener(LANGUAGE_EVENT, syncLanguage);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dataset.language = lang;
  }, [lang]);

  function setLang(next) {
    const value = next === "en" ? "en" : "ne";
    window.localStorage.setItem(LANGUAGE_KEY, value);
    document.cookie = `${LANGUAGE_KEY}=${value}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = value;
    document.documentElement.dataset.language = value;
    window.dispatchEvent(new Event(LANGUAGE_EVENT));
  }

  function t(key) {
    if (!mounted) return dictionary.ne[key] || dictionary.en[key] || key;
    return dictionary[lang]?.[key] || dictionary.en[key] || key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useT() {
  const context = useContext(LanguageContext);
  return { t: context.t, lang: context.lang, setLang: context.setLang };
}
