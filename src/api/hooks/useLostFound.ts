import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  getGuestLostFoundItems,
  getMyLostFoundClaims,
  reportLostItem,
  ReportLostItemInput,
  submitLostFoundClaim,
  SubmitClaimInput,
} from "@/api/services/lost-found.service";

export const GUEST_LOST_FOUND_KEY = ["guestLostFound"] as const;
export const MY_LOST_FOUND_CLAIMS_KEY = ["myLostFoundClaims"] as const;

export const useGetGuestLostFound = () => {
  return useQuery({
    queryKey: GUEST_LOST_FOUND_KEY,
    queryFn: getGuestLostFoundItems,
    retry: 1,
  });
};

export const useGetMyLostFoundClaims = () => {
  return useQuery({
    queryKey: MY_LOST_FOUND_CLAIMS_KEY,
    queryFn: getMyLostFoundClaims,
    retry: 1,
  });
};

export const useReportLostItem = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: ReportLostItemInput) => reportLostItem(input),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: GUEST_LOST_FOUND_KEY });
      toast.success(res?.message || "Lost item report submitted");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || err?.message || "Failed to submit lost item report";
      toast.error(msg);
    },
  });
};

export const useSubmitLostFoundClaim = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SubmitClaimInput) => submitLostFoundClaim(input),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: GUEST_LOST_FOUND_KEY });
      queryClient.invalidateQueries({ queryKey: MY_LOST_FOUND_CLAIMS_KEY });
      toast.success(res?.message || "Ownership claim submitted for review");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      const msg =
        err?.response?.data?.message || err?.message || "Failed to submit ownership claim";
      toast.error(msg);
    },
  });
};
