import axiosInstance from "@/config/axios";

export const createOrGetConversationService = async (bookingId: string) => {
  const response = await axiosInstance.post("/chat/conversation", { bookingId });
  return response.data;
};

export const listMyConversationsService = async (page = 1, limit = 50) => {
  const response = await axiosInstance.get(`/chat/conversations?page=${page}&limit=${limit}`);
  return response.data;
};

export const getChatMessagesService = async (conversationId: string, page = 1, limit = 50) => {
  const response = await axiosInstance.get(
    `/chat/messages?conversationId=${conversationId}&page=${page}&limit=${limit}`,
  );
  return response.data;
};

export const sendChatMessageService = async ({
  conversationId,
  text,
  attachments,
}: {
  conversationId: string;
  text?: string;
  attachments?: string[];
}) => {
  const response = await axiosInstance.post("/chat/send", {
    conversationId,
    text,
    attachments,
  });
  return response.data;
};

export const uploadChatImagesService = async ({
  conversationId,
  files,
  onUploadProgress,
}: {
  conversationId: string;
  files: File[];
  onUploadProgress?: (percent: number) => void;
}) => {
  const formData = new FormData();
  formData.append("type", "chat-image");
  formData.append("conversationId", conversationId);
  files.forEach((file) => formData.append("files", file));

  const response = await axiosInstance.post("/upload/files", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (progressEvent) => {
      if (!onUploadProgress || !progressEvent.total) return;
      const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
      onUploadProgress(Math.min(100, Math.max(0, percent)));
    },
  });
  return response.data;
};

export const deleteChatUploadService = async (uploadId: string) => {
  const response = await axiosInstance.delete(`/upload/files/delete/${uploadId}`);
  return response.data;
};

export const markConversationReadService = async (conversationId: string) => {
  const response = await axiosInstance.patch(`/chat/conversations/${conversationId}/read`);
  return response.data;
};
