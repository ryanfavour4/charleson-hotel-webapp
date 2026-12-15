import { useMutation, useQuery } from "@tanstack/react-query";
import {
  getMyPaymentsService,
  getVerifyPayment,
  postinitializeyPayment,
} from "../services/payment.service";
import { GetMyPaymentsResponse, InitializePaymentResponse, T_ApiResponse } from "./types";
import toast from "react-hot-toast";

export const useVerifyPayment = () => {
  return useMutation({
    mutationFn: getVerifyPayment,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSuccess: (_res: T_ApiResponse<{ reference: string | null }>) => {
      toast.success(`Payment Verified successfully!`);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    },
  });
};

export const useInitializePayment = () => {
  return useMutation({
    mutationFn: postinitializeyPayment,
    onSuccess: (res: T_ApiResponse<InitializePaymentResponse>) => {
      toast(`Redirecting to payment!`);
      console.log(res.data.data.link);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    },
  });
};

export interface PaymentHistorySummary {
  totalSpent: number;
  successfulCount: number;
  refundedAmount: number;
  refundedCount: number;
  pendingAmount: number;
  pendingCount: number;
}

const SUMMARY_PAGE_LIMIT = 100;

export const useGetMyPayments = (page: number = 1, limit: number = 3) => {
  const query = useQuery<T_ApiResponse<GetMyPaymentsResponse>>({
    queryKey: ["getMyPaymentsService", page, limit],
    queryFn: () => getMyPaymentsService({ page, limit }),
  });
  console.log(query.data?.data);
  return { ...query, data: query.data?.data };
};

export const useGetMyPaymentsSummary = () => {
  return useQuery<PaymentHistorySummary>({
    queryKey: ["getMyPaymentsSummary"],
    queryFn: async () => {
      const allPayments: GetMyPaymentsResponse["data"] = [];
      let currentPage = 1;
      let totalPages = 1;

      do {
        const res = await getMyPaymentsService({
          page: currentPage,
          limit: SUMMARY_PAGE_LIMIT,
        });
        const payload = res.data as GetMyPaymentsResponse;
        const pageItems = Array.isArray(payload?.data) ? payload.data : [];
        allPayments.push(...pageItems);

        const reportedTotalPages = Number(payload?.pagination?.totalPages ?? 0);
        totalPages = Number.isFinite(reportedTotalPages) ? reportedTotalPages : 0;

        if (pageItems.length === 0 || currentPage >= totalPages) {
          break;
        }
        currentPage += 1;
      } while (currentPage <= totalPages);

      return allPayments.reduce<PaymentHistorySummary>(
        (acc, payment) => {
          const amount = Number(payment.amount) || 0;
          if (payment.status === "successful") {
            acc.totalSpent += amount;
            acc.successfulCount += 1;
          } else if (payment.status === "refunded") {
            acc.refundedAmount += amount;
            acc.refundedCount += 1;
          } else if (payment.status === "pending") {
            acc.pendingAmount += amount;
            acc.pendingCount += 1;
          }
          return acc;
        },
        {
          totalSpent: 0,
          successfulCount: 0,
          refundedAmount: 0,
          refundedCount: 0,
          pendingAmount: 0,
          pendingCount: 0,
        },
      );
    },
    staleTime: 60_000,
  });
};
