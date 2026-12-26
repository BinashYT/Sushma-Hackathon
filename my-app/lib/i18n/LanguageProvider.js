"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { dictionary } from "./dictionary";

const LanguageContext = createContext({
  lang: "ne",
  setLang: () => {},
  t: (key) => dictionary.ne[key] || key,
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState("ne");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("cyber-chautari-language");
    const next = saved === "en" ? "en" : "ne";
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.dataset.language = next;
    setMounted(true);
  }, []);

  function setLang(next) {
    const value = next === "en" ? "en" : "ne";
    setLangState(value);
    window.localStorage.setItem("cyber-chautari-language", value);
    document.documentElement.lang = value;
    document.documentElement.dataset.language = value;
  }

  function t(key) {
    return dictionary[lang]?.[key] || dictionary.en[key] || key;
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, mounted }}>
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
