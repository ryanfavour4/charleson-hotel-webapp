import { usePWAInstallPrompt } from "@/hooks/use-pwa-install-prompt";
import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

export interface PwaInstallPromptProps {
  delayMs?: number;
  storageKey?: string;
  dismissCooldownDays?: number;
  className?: string;
}

const DEFAULT_DELAY_MS = 10_000;
const DEFAULT_STORAGE_KEY = "charleson_pwa_install_dismissed_at";
const DEFAULT_COOLDOWN_DAYS = 7;

function isWithinDismissCooldown(storageKey: string, cooldownDays: number): boolean {
  if (typeof window === "undefined" || cooldownDays <= 0) return false;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return false;
    const dismissedAt = Number(raw);
    if (!Number.isFinite(dismissedAt) || dismissedAt <= 0) return false;
    const cooldownMs = cooldownDays * 24 * 60 * 60 * 1000;
    return Date.now() - dismissedAt < cooldownMs;
  } catch {
    return false;
  }
}

function saveDismissTimestamp(storageKey: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, String(Date.now()));
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}

export default function PwaInstallPrompt({
  delayMs = DEFAULT_DELAY_MS,
  storageKey = DEFAULT_STORAGE_KEY,
  dismissCooldownDays = DEFAULT_COOLDOWN_DAYS,
  className = "",
}: PwaInstallPromptProps) {
  const { isInstallable, isInstalled, isIos, canInstallNatively, promptInstall } =
    usePWAInstallPrompt();
  const [isDismissed, setIsDismissed] = useState<boolean>(() =>
    isWithinDismissCooldown(storageKey, dismissCooldownDays),
  );
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [isPrompting, setIsPrompting] = useState<boolean>(false);

  const handleDismiss = useCallback(() => {
    saveDismissTimestamp(storageKey);
    setIsDismissed(true);
    setIsVisible(false);
  }, [storageKey]);

  useEffect(() => {
    if (isInstalled || isDismissed || !isInstallable) {
      setIsVisible(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setIsVisible(true);
    }, Math.max(0, delayMs));

    return () => window.clearTimeout(timer);
  }, [delayMs, isDismissed, isInstallable, isInstalled]);

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleDismiss();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleDismiss, isVisible]);

  const handleInstallClick = async () => {
    if (isPrompting) return;
    setIsPrompting(true);
    try {
      const outcome = await promptInstall();
      if (outcome === "accepted") {
        setIsVisible(false);
      } else if (outcome === "dismissed") {
        handleDismiss();
      }
    } finally {
      setIsPrompting(false);
    }
  };

  const shouldRender = isVisible && isInstallable && !isInstalled && !isDismissed;

  return (
    <AnimatePresence>
      {shouldRender && (
        <motion.aside
          role="region"
          aria-label="Install Charleson Luxury Hotel app"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          className={`fixed inset-x-0 top-3 z-[70] mx-auto w-[calc(100%-1.5rem)] max-w-md ${className}`}
        >
          <div className="relative flex items-start gap-3.5 rounded-2xl border border-neutral-200 bg-light p-4 shadow-lg">
            <img
              src="/icons/icon-192x192.png"
              alt="Charleson Luxury Hotel"
              className="h-11 w-11 flex-shrink-0 rounded-xl border border-neutral-100 object-contain"
            />

            <div className="min-w-0 flex-1 pr-6">
              <h2 className="font-lora text-sm font-bold text-text sm:text-base">
                Install Charleson Luxury Hotel
              </h2>

              {canInstallNatively ? (
                <>
                  <p className="mt-1 text-xs leading-relaxed text-accent">
                    Add our app to your device for faster access to rooms, services, and
                    reservations.
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      disabled={isPrompting}
                      className="btn-primary !w-auto !px-4 !py-2 text-xs"
                    >
                      <Icon icon="lucide:download" className="h-3.5 w-3.5" />
                      <span>{isPrompting ? "Opening..." : "Install App"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDismiss}
                      className="rounded-full px-3 py-2 text-xs font-medium text-grey transition-colors hover:bg-neutral-100 hover:text-text"
                    >
                      Not now
                    </button>
                  </div>
                </>
              ) : isIos ? (
                <p className="mt-1 text-xs leading-relaxed text-accent">
                  Tap <Icon icon="ion:share-outline" className="inline h-3.5 w-3.5 align-text-bottom text-primary" />{" "}
                  <span className="font-semibold text-text">Share</span> in Safari, then choose{" "}
                  <span className="font-semibold text-text">&ldquo;Add to Home Screen&rdquo;</span>.
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
              className="absolute right-3 top-3 rounded-full p-1 text-grey transition-colors hover:bg-neutral-100 hover:text-text"
            >
              <Icon icon="lucide:x" className="h-4 w-4" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
