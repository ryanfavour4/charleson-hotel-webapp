import { useAuthStore } from "@/store/auth";
import { useState, useEffect } from "react";
import { useLongPress } from "use-long-press";
import Logo from "@/components/logo/index";
import { Icon } from "@iconify/react";

export default function SupportChatBall({ disabledPages }: { disabledPages?: string[] }) {
  const { auth } = useAuthStore();
  const [showGreeting, setShowGreeting] = useState(false);
  const [position, setPosition] = useState<"right-6" | "left-6">("right-6");

  useEffect(() => {
    // Show polite brief greeting and auto-dismiss so it does not block controls
    const showTimer = setTimeout(() => setShowGreeting(true), 1500);
    const dismissTimer = setTimeout(() => setShowGreeting(false), 7000);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(dismissTimer);
    };
  }, []);

  const handlers = useLongPress(() => {
    setPosition(position === "left-6" ? "right-6" : "left-6");
  });

  return (
    <>
      <button
        className={`fixed bottom-6 z-20 rounded-full bg-primary hover:animate-shake md:bottom-6 ${position} ${disabledPages?.includes(window.location.pathname) ? "hidden" : "block"}`}
        title="Chat with Concierge (Hold to toggle left/right)"
        {...handlers()}
        onDoubleClick={() => setPosition(position === "left-6" ? "right-6" : "left-6")}
        onClick={() => window.Tawk_API?.maximize()}
      >
        <div className="relative flex size-10 items-center justify-center rounded-full bg-light shadow-lg">
          {/* Greeting bubble */}
          {showGreeting && (
            <div
              className={`absolute -top-11 z-30 flex items-center gap-2 text-nowrap rounded-2xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-md ${
                position === "left-6" ? "left-0" : "right-0"
              }`}
            >
              <span>👋 Hello {auth ? auth?.user?.fullName?.split(" ")[0] : "there"}! Need help?</span>
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowGreeting(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.stopPropagation();
                    setShowGreeting(false);
                  }
                }}
                className="cursor-pointer text-gray-400 hover:text-error"
                aria-label="Dismiss"
              >
                <Icon icon={"material-symbols-light:close-rounded"} className="text-base" />
              </span>
            </div>
          )}

          {/* Centered Logo */}
          <Logo variant="default" className="h-6 w-6" />

          {/* Ping Circle */}
          <div className="absolute inset-0 scale-50 animate-ping rounded-full bg-primary/40 pointer-events-none" />
        </div>
      </button>

      {/* <button
        className={`fixed bottom-20 z-20 rounded-full bg-primary hover:animate-shake md:bottom-10 ${position}`}
        title="Press and Hold to Change Position"
        {...handlers()}
        onDoubleClick={() => setPosition(position === "left-10" ? "right-10" : "left-10")}
        onClick={() => window.Tawk_API?.maximize()}
      >
        <div className="relative inset-0 size-11 rounded-full bg-light">
          <div
            className={`absolute -top-8 min-w-28 text-nowrap rounded border border-text/25 px-2 py-1 text-xs text-dark md:-top-8 ${position === "left-10" ? "left-0" : "right-0"}`}
          >
            👋 hello {auth ? auth?.user?.fullName?.split(" ")[0] : "there"}
          </div>
          <div className="flex items-center justify-center text-center">
            <Logo variant="default" className="h-7 w-7" />
          </div>
          <div className="absolute inset-0 scale-50 animate-ping rounded-full bg-primary" />
        </div>
      </button> */}
    </>
  );
}
