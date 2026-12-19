import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { io, Socket } from "socket.io-client";
import toast from "react-hot-toast";
import { decryptData } from "@/utils/crypt";
import {
  createOrGetConversationService,
  deleteChatUploadService,
  getChatMessagesService,
  listMyConversationsService,
  markConversationReadService,
  sendChatMessageService,
  uploadChatImagesService,
} from "../services/chat.service";
import { ChatConversationItem, ChatMessageItem, ChatMessagesResponse } from "./types";

function getSocketServerUrl(): string {
  const apiBase = import.meta.env.VITE_API_BASEURL || "";
  try {
    if (apiBase.startsWith("http://") || apiBase.startsWith("https://")) {
      return new URL(apiBase).origin;
    }
  } catch {
    // Fall back to current origin
  }
  return typeof window !== "undefined" ? window.location.origin : "";
}

function getStoredToken(): string | null {
  try {
    return decryptData(localStorage.getItem("auth") || "null")?.token || null;
  } catch {
    return null;
  }
}

export const useCreateOrGetConversation = (bookingId?: string, enabled = true) => {
  return useQuery<{ message: string; conversation: ChatConversationItem }>({
    queryKey: ["chatConversation", bookingId],
    queryFn: () => createOrGetConversationService(bookingId!),
    enabled: Boolean(bookingId) && enabled,
    retry: 1,
  });
};

export const useListMyConversations = () => {
  return useQuery<{ message: string; conversations: ChatConversationItem[] }>({
    queryKey: ["myChatConversations"],
    queryFn: () => listMyConversationsService(1, 50),
  });
};

export const useGetChatMessages = (conversationId?: string, page = 1, limit = 50) => {
  return useQuery<ChatMessagesResponse>({
    queryKey: ["chatMessages", conversationId, page, limit],
    queryFn: () => getChatMessagesService(conversationId!, page, limit),
    enabled: Boolean(conversationId),
  });
};

export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: sendChatMessageService,
    onSuccess: (res, variables) => {
      const sent = res?.messageData as ChatMessageItem | undefined;
      if (sent?._id) {
        queryClient.setQueriesData<ChatMessagesResponse>(
          { queryKey: ["chatMessages", variables.conversationId] },
          (old) => {
            if (!old) return old;
            const exists = old.messages.some((m) => m._id === sent._id);
            if (exists) return old;
            return { ...old, messages: [sent, ...old.messages] };
          },
        );
      }
      queryClient.invalidateQueries({ queryKey: ["myChatConversations"] });
    },
    onError: (error: unknown) => {
      const err = error as {
        response?: {
          status?: number;
          headers?: Record<string, string | undefined>;
          data?: { message?: string };
        };
      };
      if (err?.response?.status === 429) {
        const retryAfter = Number(err.response.headers?.["retry-after"]);
        const waitMessage =
          Number.isFinite(retryAfter) && retryAfter > 0
            ? `You're sending messages too quickly. Please wait ${retryAfter} second${retryAfter === 1 ? "" : "s"} and try again.`
            : err.response.data?.message ||
              "You're sending messages too quickly. Please wait a moment and try again.";
        toast.error(waitMessage);
        return;
      }
      const msg = err?.response?.data?.message || "Unable to send message";
      toast.error(msg);
    },
  });
};

export const useUploadChatImages = () => {
  return useMutation({
    mutationFn: uploadChatImagesService,
    onError: (error: unknown) => {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Unable to upload images";
      toast.error(msg);
    },
  });
};

export const useDeleteChatUpload = () => {
  return useMutation({
    mutationFn: deleteChatUploadService,
  });
};

export const useMarkConversationRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: markConversationReadService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myChatConversations"] });
      queryClient.invalidateQueries({ queryKey: ["chatConversation"] });
    },
  });
};

export type SocketConnectionStatus = "connecting" | "connected" | "reconnecting" | "disconnected";

export const useChatSocket = (
  conversationId?: string,
  onNewIncomingMessage?: (msg: ChatMessageItem) => void,
) => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SocketConnectionStatus>("disconnected");

  useEffect(() => {
    const token = getStoredToken();
    const serverUrl = getSocketServerUrl();
    if (!token || !serverUrl) {
      setStatus("disconnected");
      return;
    }

    setStatus("connecting");
    const socket: Socket = io(serverUrl, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
    });

    const joinActiveRoom = () => {
      if (conversationId) {
        socket.emit("joinConversation", { conversationId });
      }
    };

    socket.on("connect", () => {
      setStatus("connected");
      joinActiveRoom();
    });

    socket.io.on("reconnect_attempt", () => {
      setStatus("reconnecting");
    });

    socket.on("disconnect", () => {
      setStatus("disconnected");
    });

    socket.on("connect_error", () => {
      setStatus("disconnected");
    });

    socket.on("receiveMessage", (incoming: ChatMessageItem) => {
      if (!incoming?._id) return;
      queryClient.setQueriesData<ChatMessagesResponse>(
        { queryKey: ["chatMessages", incoming.conversationId] },
        (old) => {
          if (!old) return old;
          if (old.messages.some((m) => m._id === incoming._id)) return old;
          return { ...old, messages: [incoming, ...old.messages] };
        },
      );
      queryClient.invalidateQueries({ queryKey: ["myChatConversations"] });
      onNewIncomingMessage?.(incoming);
    });

    socket.on(
      "conversationStatusChanged",
      (payload: { conversationId: string; isClosed: boolean; closedAt: string | null }) => {
        if (!payload?.conversationId) return;
        queryClient.setQueriesData<ChatMessagesResponse>(
          { queryKey: ["chatMessages", payload.conversationId] },
          (old) =>
            old
              ? {
                  ...old,
                  conversation: {
                    ...old.conversation,
                    isClosed: payload.isClosed,
                    closedAt: payload.closedAt,
                  },
                }
              : old,
        );
        queryClient.invalidateQueries({ queryKey: ["chatConversation"] });
        queryClient.invalidateQueries({ queryKey: ["myChatConversations"] });
      },
    );

    socket.on("chat:inboxUpdated", () => {
      queryClient.invalidateQueries({ queryKey: ["myChatConversations"] });
    });

    return () => {
      if (conversationId) {
        socket.emit("leaveConversation", { conversationId });
      }
      socket.disconnect();
    };
  }, [conversationId, onNewIncomingMessage, queryClient]);

  return { connectionStatus: status };
};
