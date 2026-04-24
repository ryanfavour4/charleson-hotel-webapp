import { useMutation } from "@tanstack/react-query";
import {
  getMyPayments,
  getVerifyPayment,
  postinitializeyPayment,
} from "../services/payment.service";
import { InitializePaymentResponse, T_ApiResponse } from "./types";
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

export const useFetchPayment = () => {
  return useMutation({
    mutationFn: getMyPayments,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onSuccess: (res: T_ApiResponse<any>) => {
      toast.success(`${res.data.message}!`);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const errorMessage = error?.response?.data?.message || "Something went wrong";
      toast.error(errorMessage);
    },
  });
};
