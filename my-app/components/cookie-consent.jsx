"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n/LanguageProvider";

const CONSENT_KEY = "cyber-chautari-cookie-consent";
const CONSENT_VERSION = "1";

const CATEGORY_KEYS = [
  ["preferences", "cookies.preferences", "cookies.preferencesDesc"],
  ["analytics", "cookies.analytics", "cookies.analyticsDesc"],
  ["security", "cookies.security", "cookies.securityDesc"],
];

export default function CookieConsent() {
  const { t } = useT();
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [choices, setChoices] = useState({
    essential: true,
    preferences: false,
    analytics: false,
    security: false,
  });

  useEffect(() => {
    function openSettings() {
      setCustomizing(true);
      setVisible(true);
    }

    window.addEventListener("open-cookie-settings", openSettings);

    let saved;
    try {
      saved = JSON.parse(window.localStorage.getItem(CONSENT_KEY));
    } catch {
      saved = null;
    }

    if (saved?.version === CONSENT_VERSION) {
      setChoices({
        essential: true,
        preferences: Boolean(saved.preferences),
        analytics: Boolean(saved.analytics),
        security: Boolean(saved.security),
      });
    } else {
      setVisible(true);
    }

    return () => window.removeEventListener("open-cookie-settings", openSettings);
  }, []);

  function saveConsent(nextChoices) {
    const consent = {
      version: CONSENT_VERSION,
      essential: true,
      preferences: Boolean(nextChoices.preferences),
      analytics: Boolean(nextChoices.analytics),
      security: Boolean(nextChoices.security),
      updatedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(consent));
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${CONSENT_KEY}=saved; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    setVisible(false);
    setCustomizing(false);
  }

  function acceptAll() {
    const all = { essential: true, preferences: true, analytics: true, security: true };
    setChoices(all);
    saveConsent(all);
  }

  function rejectOptional() {
    const essentialOnly = {
      essential: true,
      preferences: false,
      analytics: false,
      security: false,
    };
    setChoices(essentialOnly);
    saveConsent(essentialOnly);
  }

  function toggleCategory(category) {
    setChoices((current) => ({ ...current, [category]: !current[category] }));
  }

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-modal={customizing ? "true" : "false"}
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
      className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-3xl rounded-[20px] border border-[#D8CABC] bg-[#FFFDF9] p-4 shadow-[0_18px_50px_rgba(23,37,58,.22)] sm:inset-x-6 sm:bottom-6 sm:p-5"
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 id="cookie-consent-title" className="text-base font-bold text-[#003893]">
              {t("cookies.title")}
            </h2>
            <p id="cookie-consent-description" className="mt-1 text-sm leading-6 text-[#68737F]">
              {t("cookies.description")}
            </p>
          </div>
          {customizing && (
            <button
              type="button"
              data-icon=""
              onClick={() => {
                setVisible(false);
                setCustomizing(false);
              }}
              aria-label={t("common.close")}
              className="before:hidden grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#D8CABC] bg-white text-[#68737F]"
            >
              ✕
            </button>
          )}
        </div>

        {customizing && (
          <div className="grid gap-2">
            <label className="flex items-start gap-3 rounded-2xl border border-[#E8DED5] bg-[#F7F3EE] p-3">
              <input type="checkbox" checked disabled className="mt-1 h-4 w-4 accent-[#003893]" />
              <span>
                <strong className="block text-sm text-[#17253A]">{t("cookies.essential")}</strong>
                <span className="mt-1 block text-xs leading-5 text-[#68737F]">{t("cookies.essentialDesc")}</span>
              </span>
              <span className="ml-auto shrink-0 text-xs font-bold text-[#68737F]">{t("cookies.alwaysOn")}</span>
            </label>

            {CATEGORY_KEYS.map(([category, titleKey, descriptionKey]) => (
              <label key={category} className="flex items-start gap-3 rounded-2xl border border-[#E8DED5] bg-white p-3">
                <input
                  type="checkbox"
                  checked={choices[category]}
                  onChange={() => toggleCategory(category)}
                  className="mt-1 h-4 w-4 accent-[#003893]"
                />
                <span>
                  <strong className="block text-sm text-[#17253A]">{t(titleKey)}</strong>
                  <span className="mt-1 block text-xs leading-5 text-[#68737F]">{t(descriptionKey)}</span>
                </span>
              </label>
            ))}
          </div>
        )}

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:justify-end">
          {customizing ? (
            <button
              type="button"
              data-icon=""
              onClick={() => saveConsent(choices)}
              className="before:hidden inline-flex min-h-11 items-center justify-center rounded-full border border-[#003893] bg-[#003893] px-4 text-sm font-bold text-white"
            >
              {t("cookies.save")}
            </button>
          ) : (
            <>
              <button
                type="button"
                data-icon=""
                onClick={() => setCustomizing(true)}
                className="before:hidden inline-flex min-h-11 items-center justify-center rounded-full border border-[#BFC9DD] bg-white px-4 text-sm font-bold text-[#003893]"
              >
                {t("cookies.manage")}
              </button>
              <button
                type="button"
                data-icon=""
                onClick={rejectOptional}
                className="before:hidden inline-flex min-h-11 items-center justify-center rounded-full border border-[#BFC9DD] bg-white px-4 text-sm font-bold text-[#003893]"
              >
                {t("cookies.essential")}
              </button>
            </>
          )}
          <button
            type="button"
            data-icon=""
            onClick={acceptAll}
            className="before:hidden inline-flex min-h-11 items-center justify-center rounded-full border border-[#003893] bg-[#003893] px-4 text-sm font-bold text-white"
          >
            {t("cookies.accept")}
          </button>
        </div>
      </div>
    </aside>
  );
}
