import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAuthStore } from "@/store/auth";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  IWishlistResponse,
} from "@/api/services/wishlist.service";
import { AxiosResponse } from "axios";

export const WISHLIST_QUERY_KEY = ["wishlist"] as const;

export const useGetWishlist = () => {
  const { auth } = useAuthStore();
  const isAuthenticated = Boolean(auth?.token);

  const query = useQuery<AxiosResponse<IWishlistResponse>>({
    queryKey: [...WISHLIST_QUERY_KEY, auth?.user?._id || "guest"],
    queryFn: getWishlist,
    enabled: isAuthenticated,
    staleTime: 60_000,
    retry: 1,
  });

  const wishlist = useMemo(() => query.data?.data?.wishlist || [], [query.data]);
  const wishlistIds = useMemo(
    () => new Set(wishlist.map((item) => item._id)),
    [wishlist],
  );

  return {
    ...query,
    wishlist,
    wishlistIds,
    count: wishlist.length,
    isAuthenticated,
  };
};

export const useAddToWishlist = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roomTypeId: string) => addToWishlist(roomTypeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
      toast.success("Saved to your wishlist");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const msg = error?.response?.data?.message || "Failed to save room to wishlist";
      toast.error(msg);
    },
  });
};

export const useRemoveFromWishlist = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (roomTypeId: string) => removeFromWishlist(roomTypeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: WISHLIST_QUERY_KEY });
      toast.success("Removed from your wishlist");
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (error: any) => {
      const msg = error?.response?.data?.message || "Failed to remove room from wishlist";
      toast.error(msg);
    },
  });
};
