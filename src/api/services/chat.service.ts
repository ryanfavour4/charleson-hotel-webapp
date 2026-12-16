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
}: {
  conversationId: string;
  text: string;
}) => {
  const response = await axiosInstance.post("/chat/send", { conversationId, text });
  return response.data;
};

export const markConversationReadService = async (conversationId: string) => {
  const response = await axiosInstance.patch(`/chat/conversations/${conversationId}/read`);
  return response.data;
};
