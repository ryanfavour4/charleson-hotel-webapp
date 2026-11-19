import axiosInstance from "@/config/axios";

export const getAllActiveServices = async () => {
  const response = await axiosInstance.get(`/services/all`);
  return response;
};

export const getActiveServiceBySlug = async (slug: string) => {
  const response = await axiosInstance.get(`/services/slug/${slug}`);
  return response;
};
