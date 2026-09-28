import axiosInstance from "@/config/axios";
import { generateQueryParams } from "@/utils/generate-query-params";

type TReviewParams = {
  page?: number;
  limit?: number;
  userId?: string;
  roomTypeId?: string;
  serviceId?: string;
};

export const getAllReviewsService = async (params: TReviewParams) => {
  const response = await axiosInstance.get(`/reviews${generateQueryParams(params)}`);
  return response;
};

export const postCreateReviewService = async (payload: {
  roomTypeId?: string;
  serviceId?: string;
  rating: number;
  comment: string;
}) => {
  const response = await axiosInstance.post("/reviews/create", payload);
  return response.data;
};
