"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { dictionary } from "./dictionary";

const LANGUAGE_KEY = "cyber-chautari-language";
const LANGUAGE_EVENT = "cyber-chautari-language-change";

const LanguageContext = createContext({
  lang: "ne",
  setLang: () => {},
  t: (key) => dictionary.ne[key] || key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("ne");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(LANGUAGE_KEY);
    const next = saved === "en" ? "en" : "ne";
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dataset.language = next;
    setMounted(true);

    function syncLanguage(event) {
      if (event.key && event.key !== LANGUAGE_KEY) return;
      const nextLanguage =
        window.localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "ne";
      setLangState(nextLanguage);
      document.documentElement.lang = nextLanguage;
      document.documentElement.dataset.language = nextLanguage;
      setMounted(true);
    }

    window.addEventListener("storage", syncLanguage);
    window.addEventListener(LANGUAGE_EVENT, syncLanguage);
    return () => {
      window.removeEventListener("storage", syncLanguage);
      window.removeEventListener(LANGUAGE_EVENT, syncLanguage);
    };
  }, []);

  function setLang(next) {
    const value = next === "en" ? "en" : "ne";
    window.localStorage.setItem(LANGUAGE_KEY, value);
    setLangState(value);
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
