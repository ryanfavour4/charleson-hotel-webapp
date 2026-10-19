import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getAllReviewsService, postCreateReviewService } from "../services/reviews.service";
import { GetAllReviewsResponse, T_ApiResponse } from "./types";
import toast from "react-hot-toast";

type TUseGetAllReviewsArgs = {
  userId?: string;
  roomTypeId?: string;
  serviceId?: string;
  page: number;
  limit: number;
};

export const useGetAllReviews = ({
  limit,
  page,
  roomTypeId,
  serviceId,
  userId,
}: TUseGetAllReviewsArgs) => {
  const query = useQuery<T_ApiResponse<GetAllReviewsResponse>>({
    queryKey: ["getAllReviewsService", userId, roomTypeId, serviceId, page, limit],
    queryFn: () => getAllReviewsService({ userId, page, limit, roomTypeId, serviceId }),
  });

  if (query.isSuccess) {
    // do something probably
  }

  if (query.isError) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const errorMessage = (query.error as any)?.response?.data?.message || "Something went wrong";
    toast.error(errorMessage);
  }

  return { ...query, data: query.data?.data };
};

export const useCreateReview = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postCreateReviewService,
    onSuccess: (res: T_ApiResponse<{ message: string }>) => {
      const message = res?.data?.message || "Message sent successfully";
      queryClient.invalidateQueries({ queryKey: ["getAllReviewsService"] });
      toast.success(message);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    },
  });
};
