"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "projeazad_install_dismissed";

export default function InstallPromptBanner() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(display-mode: standalone)").matches) return;
    if (localStorage.getItem(DISMISS_KEY) === "1") return;

    function onBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      if (window.innerWidth >= 768) return;
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    }

    function onAppInstalled() {
      localStorage.setItem(DISMISS_KEY, "1");
      setVisible(false);
      setDeferredPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  function handleDismiss() {
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
    setDeferredPrompt(null);
  }

  async function handleInstall() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    localStorage.setItem(DISMISS_KEY, "1");
    setVisible(false);
    setDeferredPrompt(null);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label="نصب اپلیکیشن"
      className="fixed bottom-16 inset-x-3 z-40 md:hidden bg-[var(--surface)] border border-[var(--brand)]/25 rounded-[16px] shadow-editorial p-3.5 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 rounded-[10px] bg-[var(--paper)] border border-[var(--border)] flex items-center justify-center shrink-0 text-[var(--brand)]">
          <Download className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <div className="font-bold text-xs text-[var(--ink)] truncate">
            نصب اپلیکیشن پروژه‌آزاد
          </div>
          <div className="text-[11px] text-[var(--muted)] truncate">
            دسترسی سریع و آفلاین روی گوشی
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={handleInstall}
          className="min-h-[40px] px-4 rounded-[8px] bg-[var(--brand)] text-white text-xs font-bold hover:opacity-95 transition-opacity"
        >
          نصب
        </button>
        <button
          type="button"
          aria-label="بستن پیشنهاد نصب"
          onClick={handleDismiss}
          className="w-10 h-10 rounded-[8px] inline-flex items-center justify-center text-[var(--muted)] hover:bg-[var(--surface-muted)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
