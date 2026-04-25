import PortalRoot from "@/layout/portal-root";
import { useRef } from "react";

const ChatPage = () => {
  const windowHeight = window.innerHeight;
  const containerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const marginTop = Math.floor(windowHeight / 1.2); // Adjust this value as needed

  const scrollToBottom = (smooth = true) => {
    const el = containerRef.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  };

  const handleFocus = () => {
    setTimeout(() => scrollToBottom(true), 200); // wait for keyboard
  };

  const handleInput = () => {
    scrollToBottom(false); // instant while typing
  };

  return (
    <PortalRoot>
      <div className="h-svh overflow-y-auto bg-gray-100">
        {/* Long content to force scroll */}
        <div
          ref={containerRef}
          className="h-dvh space-y-4 overflow-y-scroll border-4 border-red-500 pb-0"
        >
          {Array.from({ length: 5 }).map((_, i) => (
            <p key={i} className="rounded bg-white p-3 shadow">
              Message {i + 1}{" "}
              {containerRef.current
                ? `(Container height: ${Math.floor(containerRef.current.clientHeight / 1.2)}px)`
                : ""}
              {Math.floor(windowHeight / 1.2)}px
            </p>
          ))}

          {/* Sticky element INSIDE scroll container */}
          <div style={{ marginTop }} className={`sticky bottom-0 min-h-28 bg-primary p-4`}>
            I will stick to the bottom when you scroll
            <textarea
              name="message"
              rows={1}
              placeholder="Type a message..."
              className="w-full resize-none rounded-lg border p-3 text-base outline-none"
              autoComplete="off"
              ref={textareaRef}
              onFocus={handleFocus}
              onInput={handleInput}
              autoCapitalize="none"
              spellCheck={false}
            />
          </div>
        </div>
      </div>
    </PortalRoot>
  );
};

export default ChatPage;
