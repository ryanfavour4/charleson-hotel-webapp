import React from "react";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";
import {
  useAddToWishlist,
  useGetWishlist,
  useRemoveFromWishlist,
} from "@/api/hooks/useWishlist";
import { getCurrentFullPath, saveRedirectPath } from "@/utils/redirects";

interface WishlistButtonProps {
  roomTypeId?: string;
  className?: string;
  iconSize?: number;
}

export default function WishlistButton({
  roomTypeId,
  className = "",
  iconSize = 25,
}: WishlistButtonProps) {
  const { wishlistIds, isAuthenticated } = useGetWishlist();
  const addMutation = useAddToWishlist();
  const removeMutation = useRemoveFromWishlist();

  const isSaved = Boolean(roomTypeId && isAuthenticated && wishlistIds.has(roomTypeId));
  const isPending = addMutation.isPending || removeMutation.isPending;

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (!roomTypeId || isPending) return;

    if (!isAuthenticated) {
      saveRedirectPath(getCurrentFullPath());
      toast.error("Please log in to save rooms to your wishlist");
      return;
    }

    if (isSaved) {
      removeMutation.mutate(roomTypeId);
    } else {
      addMutation.mutate(roomTypeId);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending || !roomTypeId}
      aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
      aria-pressed={isSaved}
      title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
      className={className}
    >
      <Icon
        icon={isSaved ? "solar:heart-bold" : "solar:heart-angle-broken"}
        width={iconSize}
        height={iconSize}
        className={`transition-transform duration-150 ${
          isPending ? "scale-90 opacity-60" : "hover:scale-110"
        } ${isSaved ? "text-rose-600" : "text-dark"}`}
      />
    </button>
  );
}
