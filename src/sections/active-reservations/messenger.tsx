import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { Icon } from "@iconify/react";
import hotelLogo from "/svg/logo.svg";
import {
  useChatSocket,
  useCreateOrGetConversation,
  useGetChatMessages,
  useMarkConversationRead,
  useSendChatMessage,
} from "@/api/hooks/useChat";
import { ChatMessageItem } from "@/api/hooks/types";

type MessengerProps = {
  bookingId?: string;
  className?: string;
};

function formatMessageTime(dateStr?: string): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function getSenderDisplay(msg: ChatMessageItem): { name: string; roleLabel: string } {
  const senderObj = typeof msg.senderId === "object" && msg.senderId !== null ? msg.senderId : null;
  if (msg.senderModel === "User") {
    return {
      name: senderObj?.fullName || "You",
      roleLabel: "Guest",
    };
  }
  return {
    name: senderObj?.fullName || "Hotel Staff",
    roleLabel: "Concierge",
  };
}

const Messenger = ({ bookingId: bookingIdProp, className = "" }: MessengerProps) => {
  const { id: routeBookingId } = useParams();
  const bookingId = bookingIdProp || routeBookingId;

  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    data: convResponse,
    isLoading: isConvLoading,
    isError: isConvError,
    error: convError,
    refetch: refetchConv,
  } = useCreateOrGetConversation(bookingId);

  const conversation = convResponse?.conversation;
  const conversationId = conversation?._id;

  const {
    data: messagesData,
    isLoading: isMsgsLoading,
    isError: isMsgsError,
    refetch: refetchMessages,
  } = useGetChatMessages(conversationId);

  const { mutate: sendMessage, isPending: isSending } = useSendChatMessage();
  const { mutate: markRead } = useMarkConversationRead();

  const handleIncomingMessage = useCallback(
    (msg: ChatMessageItem) => {
      if (msg.senderModel === "Admin" && conversationId) {
        markRead(conversationId);
      }
    },
    [conversationId, markRead],
  );

  const { connectionStatus } = useChatSocket(conversationId, handleIncomingMessage);

  // Messages from API are newest-first; display chronologically (oldest -> newest)
  const orderedMessages = useMemo(() => {
    const list = messagesData?.messages || [];
    return [...list].reverse();
  }, [messagesData?.messages]);

  const isClosed = Boolean(messagesData?.conversation?.isClosed ?? conversation?.isClosed);

  const messageCount = messagesData?.messages?.length ?? 0;

  useEffect(() => {
    if (conversationId && messageCount >= 0) {
      markRead(conversationId);
    }
  }, [conversationId, messageCount, markRead]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [orderedMessages.length]);

  const handleSendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed || !conversationId || isSending || isClosed) return;
    sendMessage(
      { conversationId, text: trimmed },
      {
        onSuccess: () => {
          setDraft("");
        },
      },
    );
  };

  const convErrorMessage =
    (convError as { response?: { data?: { message?: string } } })?.response?.data?.message ||
    "Unable to load concierge conversation.";

  return (
    <aside
      className={`flex h-full min-h-[460px] w-full flex-col overflow-hidden rounded-xl bg-white lg:bg-light lg:shadow-lg ${className}`}
    >
      {/* HEADER */}
      <div className="flex flex-none flex-col items-center justify-center gap-1 border-b border-neutral-200 px-4 py-4">
        <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 p-1.5">
          <img src={hotelLogo} alt="Charleson Luxury Hotel" className="size-7 object-contain" />
        </div>
        <h2 className="text-sm font-semibold text-neutral-800">Charleson Concierge Desk</h2>
        <div className="flex items-center gap-2">
          <p className="text-[10px] font-medium uppercase tracking-wide text-primary">
            {isClosed ? "Closed Conversation" : "Shared Hotel Concierge"}
          </p>
          {connectionStatus === "reconnecting" && (
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-700">
              Reconnecting...
            </span>
          )}
        </div>
      </div>

      {/* MESSAGES */}
      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4">
        {isConvLoading || isMsgsLoading ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-grey">
            <Icon icon="line-md:loading-twotone-loop" className="size-7 text-primary" />
            <p className="text-xs">Loading conversation...</p>
          </div>
        ) : isConvError ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <Icon icon="lucide:alert-circle" className="size-7 text-error" />
            <p className="text-sm text-accent">{convErrorMessage}</p>
            <button
              type="button"
              onClick={() => refetchConv()}
              className="btn-white !w-auto !px-4 !py-1.5 text-xs"
            >
              Retry
            </button>
          </div>
        ) : isMsgsError ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 py-10 text-center">
            <Icon icon="lucide:alert-circle" className="size-7 text-error" />
            <p className="text-sm text-accent">Failed to load messages.</p>
            <button
              type="button"
              onClick={() => refetchMessages()}
              className="btn-white !w-auto !px-4 !py-1.5 text-xs"
            >
              Retry
            </button>
          </div>
        ) : orderedMessages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center">
            <Icon icon="fluent:chat-24-regular" className="size-8 text-primary/70" />
            <p className="text-sm font-medium text-text">No messages yet</p>
            <p className="max-w-xs text-xs text-grey">
              Send a message below to reach our concierge desk regarding your stay.
            </p>
          </div>
        ) : (
          orderedMessages.map((msg) => {
            const isGuest = msg.senderModel === "User";
            const { name, roleLabel } = getSenderDisplay(msg);
            return (
              <div
                key={msg._id}
                className={`flex flex-col ${isGuest ? "items-end" : "items-start"}`}
              >
                <span className="mb-1 px-1 text-[11px] text-grey">
                  {name} · {roleLabel} · {formatMessageTime(msg.createdAt)}
                </span>
                <div
                  className={`${
                    isGuest
                      ? "rounded-tr-none bg-primary text-white"
                      : "rounded-tl-none bg-neutral-100 text-neutral-800"
                  } max-w-[82%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* INPUT AREA */}
      <div className="flex-none border-t border-neutral-100 bg-white p-3">
        {isClosed ? (
          <div className="rounded-xl bg-neutral-100 px-3 py-2.5 text-center text-xs font-medium text-accent">
            This conversation has been closed by hotel management and is read-only.
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              disabled={!conversationId || isSending}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              maxLength={2000}
              placeholder="Type your message..."
              className="flex-1 rounded-xl border border-neutral-200 bg-transparent px-3 py-2.5 text-sm text-text placeholder:text-grey focus:border-primary focus:outline-none disabled:opacity-50"
            />
            <button
              type="button"
              aria-label="Send message"
              disabled={!conversationId || !draft.trim() || isSending}
              onClick={handleSendMessage}
              className="flex-none rounded-xl bg-primary p-3 text-white shadow-sm transition-transform hover:bg-primary/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSending ? (
                <Icon icon="line-md:loading-twotone-loop" className="size-5" />
              ) : (
                <Icon icon="mynaui:send-solid" className="size-5" />
              )}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Messenger;
