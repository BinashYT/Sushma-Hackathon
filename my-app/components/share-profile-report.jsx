
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import QRCode from "qrcode";
import { useT } from "@/lib/i18n/LanguageProvider";

export default function ShareProfileReport({
  title,
  text,
  url,
  label = "share",
  compact = false,
}) {
  const { t } = useT();

  const [open, setOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function getShareUrl() {
    if (typeof window === "undefined") return "";

    const value = url || window.location.href;

    return value.startsWith("http")
      ? value
      : new URL(value, window.location.origin).toString();
  }

  useEffect(() => {
    if (!open) {
      setQrUrl("");
      return;
    }

    let cancelled = false;

    async function generateQR() {
      try {
        const result = await QRCode.toDataURL(getShareUrl(), {
          width: 320,
          margin: 2,
          color: {
            dark: "#17253A",
            light: "#FFFDF9",
          },
          errorCorrectionLevel: "M",
        });

        if (!cancelled) setQrUrl(result);
      } catch {
        if (!cancelled) setQrUrl("");
      }
    }

    generateQR();

    return () => {
      cancelled = true;
    };
  }, [open, url]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  async function copyLink() {
    const shareUrl = getShareUrl();

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt(t("share.copyPrompt"), shareUrl);
    }
  }

  async function nativeShare() {
    const shareUrl = getShareUrl();

    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.error("Sharing failed:", error);
        }
      }
    } else {
      await copyLink();
    }
  }

  function downloadQr() {
    if (!qrUrl) return;

    const anchor = document.createElement("a");
    anchor.href = qrUrl;
    anchor.download = `${label}-qr.png`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  }

  // Explicitly override global button styling.
  const buttonBase = `
    !inline-flex !items-center !justify-center
    !gap-2 !text-center !normal-case
    !tracking-normal !leading-none
    !appearance-none !outline-none
    before:!hidden after:!hidden
    [&>svg]:!block [&>svg]:!shrink-0
    [&>svg]:!m-0
  `;

  const iconClass = "!h-[19px] !w-[19px] !shrink-0 !block";

  const modal = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("share.title")}
      className="
        fixed inset-0 z-[9999]
        flex items-center justify-center
        overflow-y-auto overscroll-contain
        bg-[#17253A]/60
        p-3 sm:p-5
        backdrop-blur-sm
      "
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          setOpen(false);
        }
      }}
    >
      <div
        className="
          relative isolate my-auto
          w-full max-w-md
          rounded-[24px]
          border border-white/70
          bg-[#FFFDF9]
          p-4 sm:p-6
          shadow-[0_24px_70px_rgba(23,37,58,.28)]
        "
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* HEADER */}
        <div className="flex w-full items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#DC143C]">
              {t("share.eyebrow")}
            </p>

            <h2 className="mt-1 text-xl font-extrabold leading-snug text-[#17253A]">
              {t("share.title")}
            </h2>
          </div>

          {/* CENTERED CLOSE BUTTON */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("common.close")}
            className={`
              ${buttonBase}
              !relative !h-10 !w-10
              !min-h-0 !min-w-0
              !shrink-0 !p-0
              !rounded-xl
              !border !border-[#DDD3C8]
              !bg-white
              !text-[#68737F]
              !shadow-sm
              transition-colors duration-200
              hover:!border-[#DC143C]/30
              hover:!bg-[#FFF1F3]
              hover:!text-[#DC143C]
              focus-visible:!ring-2
              focus-visible:!ring-[#003893]
              active:!scale-95
            `}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="!block !h-[18px] !w-[18px]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* QR CODE */}
        <div className="mt-5 rounded-[20px] border border-[#E8DED5] bg-white p-3 sm:p-4">
          <div className="mx-auto flex aspect-square w-full max-w-[256px] items-center justify-center">
            {qrUrl ? (
              <img
                src={qrUrl}
                alt={t("share.qrAlt")}
                className="block h-full w-full rounded-xl object-contain"
              />
            ) : (
              <div className="grid h-full w-full place-items-center rounded-xl bg-[#F3F5F8] text-sm text-[#68737F]">
                {t("common.loading")}
              </div>
            )}
          </div>

          <p className="mt-3 line-clamp-2 break-words text-center text-sm font-bold leading-6 text-[#17253A]">
            {title}
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">

          {/* SHARE */}
          <button
            type="button"
            onClick={nativeShare}
            className={`
              ${buttonBase}
              !min-h-12 !w-full
              !rounded-xl !border-0
              !bg-gradient-to-r
              !from-[#003893] !to-[#0E56C9]
              !px-3 !py-3
              !text-sm !font-bold !text-white
              shadow-[0_4px_12px_rgba(0,56,147,.2)]
              transition-all duration-200
              hover:!brightness-110
              active:!scale-[0.98]
            `}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={iconClass}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
            </svg>

            <span className="!block !leading-6">
              {t("share.share")}
            </span>
          </button>

          {/* COPY LINK */}
          <button
            type="button"
            onClick={copyLink}
            className={`
              ${buttonBase}
              !min-h-12 !w-full
              !rounded-xl
              !border !border-[#C9D5E8]
              !bg-white
              !px-3 !py-3
              !text-sm !font-bold !text-[#003893]
              transition-colors duration-200
              hover:!bg-[#EEF3FF]
              active:!scale-[0.98]
            `}
          >
            {copied ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={iconClass}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={iconClass}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
              </svg>
            )}

            <span className="!block !leading-6">
              {copied ? t("share.copied") : t("share.copy")}
            </span>
          </button>

          {/* DOWNLOAD QR */}
          <button
            type="button"
            onClick={downloadQr}
            disabled={!qrUrl}
            className={`
              ${buttonBase}
              !min-h-12 !w-full
              !rounded-xl
              !border !border-[#DDE3EE]
              !bg-white
              !px-3 !py-3
              !text-sm !font-bold !text-[#68737F]
              transition-colors duration-200
              hover:!bg-[#F3F5F8]
              active:!scale-[0.98]
              disabled:!cursor-not-allowed
              disabled:!opacity-50
            `}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={iconClass}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 3v12m-5-5 5 5 5-5" />
              <path d="M5 17v3h14v-3" />
            </svg>

            <span className="!block !leading-6">
              {t("share.downloadQr")}
            </span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* SHARE TRIGGER */}
      <button
        type="button"
        onClick={() => {
          setCopied(false);
          setOpen(true);
        }}
        className={`
          ${buttonBase}
          !shrink-0
          !rounded-full
          !border !border-[#C9D5E8]
          !bg-white
          !font-bold !text-[#003893]
          !whitespace-nowrap
          transition-colors duration-200
          hover:!border-[#003893]/40
          hover:!bg-[#EEF3FF]
          focus-visible:!ring-2
          focus-visible:!ring-[#003893]
          active:!scale-[0.98]
          ${
            compact
              ? "!h-10 !px-3.5 !text-xs"
              : "!min-h-11 !px-4 !text-sm"
          }
        `}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="!block !h-[17px] !w-[17px] !shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 10.5 6.8-4M8.6 13.5l6.8 4" />
        </svg>

        <span className="!block !leading-normal">
          {t("share.button")}
        </span>
      </button>

      {mounted && open && createPortal(modal, document.body)}
    </>
  );
}
