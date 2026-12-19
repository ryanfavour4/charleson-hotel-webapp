import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";
import hotelLogo from "/svg/logo.svg";
import {
  useChatSocket,
  useCreateOrGetConversation,
  useDeleteChatUpload,
  useGetChatMessages,
  useMarkConversationRead,
  useSendChatMessage,
  useUploadChatImages,
} from "@/api/hooks/useChat";
import { ChatAttachmentItem, ChatMessageItem } from "@/api/hooks/types";
import { compressChatImage, validateChatImageFile } from "@/utils/chat-image";
import Modal from "@/components/modal";

type MessengerProps = {
  bookingId?: string;
  className?: string;
};

type DraftImageItem = {
  localId: string;
  file: File;
  previewUrl: string;
  status: "uploading" | "uploaded" | "error";
  uploadId?: string;
  remoteUrl?: string;
  errorMessage?: string;
};

const MAX_IMAGES_PER_MESSAGE = 3;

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

function getAttachmentImageUrl(att: ChatAttachmentItem): string | null {
  if (!att.uploadId || typeof att.uploadId !== "object") return null;
  return att.uploadId.url || null;
}

const Messenger = ({ bookingId: bookingIdProp, className = "" }: MessengerProps) => {
  const { id: routeBookingId } = useParams();
  const bookingId = bookingIdProp || routeBookingId;

  const [draft, setDraft] = useState("");
  const [draftImages, setDraftImages] = useState<DraftImageItem[]>([]);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [failedImageKeys, setFailedImageKeys] = useState<Record<string, boolean>>({});
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const draftImagesRef = useRef<DraftImageItem[]>([]);
  draftImagesRef.current = draftImages;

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
  const { mutateAsync: uploadImages, isPending: isUploading } = useUploadChatImages();
  const { mutate: deleteUpload } = useDeleteChatUpload();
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

  useEffect(() => {
    if (!lightboxUrl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxUrl(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxUrl]);

  useEffect(() => {
    return () => {
      draftImagesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, []);

  const uploadDraftBatch = async (itemsToUpload: DraftImageItem[]) => {
    if (!conversationId || itemsToUpload.length === 0) return;

    setUploadProgress(0);
    try {
      const compressedFiles = await Promise.all(
        itemsToUpload.map((item) => compressChatImage(item.file)),
      );
      const res = await uploadImages({
        conversationId,
        files: compressedFiles,
        onUploadProgress: (pct) => setUploadProgress(pct),
      });

      const uploadedList = (res?.uploads || []) as Array<{ _id: string; url: string }>;
      setDraftImages((prev) =>
        prev.map((item) => {
          const idx = itemsToUpload.findIndex((u) => u.localId === item.localId);
          if (idx === -1) return item;
          const uploaded = uploadedList[idx];
          if (!uploaded?._id) {
            return { ...item, status: "error", errorMessage: "Upload failed" };
          }
          return {
            ...item,
            status: "uploaded",
            uploadId: uploaded._id,
            remoteUrl: uploaded.url,
            errorMessage: undefined,
          };
        }),
      );
    } catch {
      setDraftImages((prev) =>
        prev.map((item) =>
          itemsToUpload.some((u) => u.localId === item.localId)
            ? { ...item, status: "error", errorMessage: "Upload failed. Tap retry." }
            : item,
        ),
      );
    } finally {
      setUploadProgress(0);
    }
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selected.length || !conversationId || isClosed) return;

    const remainingSlots = MAX_IMAGES_PER_MESSAGE - draftImages.length;
    if (remainingSlots <= 0) {
      toast.error(`Maximum ${MAX_IMAGES_PER_MESSAGE} images allowed per message.`);
      return;
    }

    const candidates = selected.slice(0, remainingSlots);
    if (selected.length > remainingSlots) {
      toast.error(`Only ${MAX_IMAGES_PER_MESSAGE} images can be attached per message.`);
    }

    const validItems: DraftImageItem[] = [];
    for (const file of candidates) {
      const err = validateChatImageFile(file);
      if (err) {
        toast.error(err);
        continue;
      }
      validItems.push({
        localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        previewUrl: URL.createObjectURL(file),
        status: "uploading",
      });
    }

    if (!validItems.length) return;

    setDraftImages((prev) => [...prev, ...validItems]);
    await uploadDraftBatch(validItems);
  };

  const handleRemoveDraftImage = (item: DraftImageItem) => {
    URL.revokeObjectURL(item.previewUrl);
    setDraftImages((prev) => prev.filter((d) => d.localId !== item.localId));
    if (item.status === "uploaded" && item.uploadId) {
      deleteUpload(item.uploadId);
    }
  };

  const handleRetryDraftImage = async (item: DraftImageItem) => {
    setDraftImages((prev) =>
      prev.map((d) =>
        d.localId === item.localId ? { ...d, status: "uploading", errorMessage: undefined } : d,
      ),
    );
    await uploadDraftBatch([item]);
  };

  const uploadedAttachmentIds = draftImages
    .filter((d) => d.status === "uploaded" && d.uploadId)
    .map((d) => d.uploadId as string);
  const hasUploadingImages = draftImages.some((d) => d.status === "uploading");
  const hasFailedImages = draftImages.some((d) => d.status === "error");

  const canSend =
    Boolean(conversationId) &&
    !isSending &&
    !isUploading &&
    !hasUploadingImages &&
    !hasFailedImages &&
    !isClosed &&
    (Boolean(draft.trim()) || uploadedAttachmentIds.length > 0);

  const handleSendMessage = () => {
    const trimmed = draft.trim();
    if (!canSend || !conversationId) return;

    sendMessage(
      {
        conversationId,
        text: trimmed || undefined,
        attachments: uploadedAttachmentIds.length > 0 ? uploadedAttachmentIds : undefined,
      },
      {
        onSuccess: () => {
          setDraft("");
          draftImagesRef.current.forEach((item) => URL.revokeObjectURL(item.previewUrl));
          setDraftImages([]);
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
            const attachments = msg.attachments || [];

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
                  } max-w-[82%] space-y-2 whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-sm`}
                >
                  {attachments.length > 0 && (
                    <div
                      className={`grid gap-1.5 ${
                        attachments.length === 1 ? "grid-cols-1" : "grid-cols-2"
                      }`}
                    >
                      {attachments.map((att, index) => {
                        const attKey = `${msg._id}-${att._id || index}`;
                        const imageUrl = getAttachmentImageUrl(att);
                        const isBroken = !imageUrl || failedImageKeys[attKey];

                        if (isBroken) {
                          return (
                            <div
                              key={attKey}
                              className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs ${
                                isGuest
                                  ? "border-white/25 bg-white/10 text-white/90"
                                  : "border-neutral-200 bg-white text-neutral-500"
                              }`}
                            >
                              <Icon icon="lucide:image-off" className="size-4 flex-shrink-0" />
                              <span>Image no longer available</span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={attKey}
                            type="button"
                            onClick={() => setLightboxUrl(imageUrl)}
                            className="group relative overflow-hidden rounded-xl focus:outline-none"
                          >
                            <img
                              src={imageUrl}
                              alt="Chat attachment"
                              onError={() =>
                                setFailedImageKeys((prev) => ({ ...prev, [attKey]: true }))
                              }
                              className={`w-full rounded-xl object-cover transition group-hover:opacity-95 ${
                                attachments.length === 1 ? "max-h-56 min-w-[160px]" : "h-28"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {msg.text && <p>{msg.text}</p>}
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
          <div className="space-y-2.5">
            {/* Selected Image Previews */}
            {draftImages.length > 0 && (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {draftImages.map((item) => (
                    <div
                      key={item.localId}
                      className="relative size-16 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                    >
                      <img
                        src={item.previewUrl}
                        alt="Selected preview"
                        className={`h-full w-full object-cover ${
                          item.status === "uploading" ? "opacity-50" : ""
                        }`}
                      />
                      {item.status === "uploading" && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <Icon icon="line-md:loading-twotone-loop" className="size-5 text-white" />
                        </div>
                      )}
                      {item.status === "error" && (
                        <button
                          type="button"
                          onClick={() => handleRetryDraftImage(item)}
                          title={item.errorMessage || "Retry upload"}
                          className="absolute inset-0 flex flex-col items-center justify-center bg-black/55 text-[10px] font-medium text-white"
                        >
                          <Icon icon="lucide:rotate-cw" className="size-4" />
                          <span>Retry</span>
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Remove image"
                        onClick={() => handleRemoveDraftImage(item)}
                        className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black"
                      >
                        <Icon icon="lucide:x" className="size-3" />
                      </button>
                    </div>
                  ))}
                </div>
                {isUploading && uploadProgress > 0 && (
                  <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-200">
                    <div
                      className="h-full bg-primary transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFilesSelected}
                className="hidden"
              />
              <button
                type="button"
                aria-label="Attach images"
                title="Attach up to 3 images (JPEG, PNG, WebP)"
                disabled={
                  !conversationId || isSending || draftImages.length >= MAX_IMAGES_PER_MESSAGE
                }
                onClick={() => fileInputRef.current?.click()}
                className="flex-none rounded-xl border border-neutral-200 p-2.5 text-accent transition hover:border-primary/60 hover:text-primary disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Icon icon="lucide:image-plus" className="size-5" />
              </button>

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
                placeholder={
                  draftImages.length > 0 ? "Add an optional caption..." : "Type your message..."
                }
                className="flex-1 rounded-xl border border-neutral-200 bg-transparent px-3 py-2.5 text-sm text-text placeholder:text-grey focus:border-primary focus:outline-none disabled:opacity-50"
              />
              <button
                type="button"
                aria-label="Send message"
                disabled={!canSend}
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
          </div>
        )}
      </div>

      {/* LIGHTBOX */}
      {lightboxUrl && (
        <Modal
          closeModal={() => setLightboxUrl(null)}
          isModalClosed={lightboxUrl === null}
          onClick={() => setLightboxUrl(null)}
          parentClassName="fixed inset-0 z-50 flex items-center justify-center !bg-black/80 p-4"
        >
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => setLightboxUrl(null)}
            className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <Icon icon="lucide:x" className="size-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Full size chat attachment"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />
        </Modal>
      )}
    </aside>
  );
};

export default Messenger;
