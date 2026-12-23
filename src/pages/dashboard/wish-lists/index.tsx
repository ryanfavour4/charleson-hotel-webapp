import { Link } from "react-router";
import { Icon } from "@iconify/react";
import EmptyState from "./empty-state";
import { useGetWishlist, useRemoveFromWishlist } from "@/api/hooks/useWishlist";
import { IGetAllRoomsTypesResData } from "@/api/hooks/types";
import { getRatingPerformance } from "@/utils/rating";

export default function WishLists() {
  const { wishlist, isLoading, isError, refetch } = useGetWishlist();
  const removeMutation = useRemoveFromWishlist();

  return (
    <div className="flex min-h-screen w-full flex-col gap-6 rounded-2xl bg-light px-6 py-6 lg:ml-4">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-dark">Wish Lists</h1>
          <p className="mt-1 text-sm text-grey">
            Your saved rooms and suites for future stays.
          </p>
        </div>

        {!isLoading && !isError && wishlist.length > 0 && (
          <span className="rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
            {wishlist.length} {wishlist.length === 1 ? "Saved Room" : "Saved Rooms"}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white"
            >
              <div className="h-48 w-full bg-gray-200" />
              <div className="space-y-3 p-4">
                <div className="h-5 w-2/3 rounded bg-gray-200" />
                <div className="h-4 w-1/2 rounded bg-gray-200" />
                <div className="h-9 w-full rounded bg-gray-200" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 p-10 text-center">
          <Icon icon="lucide:alert-circle" className="mb-3 text-3xl text-red-500" />
          <p className="text-base font-medium text-dark">Unable to load your wishlist</p>
          <p className="mt-1 text-sm text-grey">Please check your connection and try again.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="btn-primary mt-4 rounded-lg px-5 py-2 text-sm font-medium"
          >
            Try Again
          </button>
        </div>
      ) : wishlist.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((room: IGetAllRoomsTypesResData) => {
            const avgRating = !isNaN(Number(room?.rating?.average))
              ? Number(room.rating.average)
              : 0;
            const totalReviews = Number(room?.rating?.totalReviews) || 0;
            const performance = getRatingPerformance(avgRating, totalReviews);
            const coverImage = room?.images?.[0]?.url || "/images/placeholder-room.jpg";
            const isRemoving =
              removeMutation.isPending && removeMutation.variables === room._id;

            return (
              <div
                key={room._id}
                className="flex flex-col overflow-hidden rounded-xl border border-text/10 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-52 w-full overflow-hidden">
                  <Link to={`/all-rooms/${room._id}?slug=${room.slug}`}>
                    <img
                      src={coverImage}
                      alt={room.name}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </Link>

                  {room.bookingAvailability === "fully-booked" && (
                    <span className="absolute left-3 top-3 rounded-full bg-rose-600/95 px-3 py-1 text-xs font-semibold text-white shadow">
                      Fully Booked
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => removeMutation.mutate(room._id)}
                    disabled={isRemoving}
                    aria-label={`Remove ${room.name} from wishlist`}
                    title="Remove from wishlist"
                    className="absolute right-3 top-3 rounded-full bg-white p-2 shadow-md transition hover:scale-105 disabled:opacity-60"
                  >
                    <Icon
                      icon="solar:heart-bold"
                      width="20"
                      height="20"
                      className="text-rose-600"
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/all-rooms/${room._id}?slug=${room.slug}`}
                        className="text-lg font-semibold leading-tight text-dark hover:text-primary"
                      >
                        {room.name}
                      </Link>
                      <span
                        className={`shrink-0 rounded-md px-2 py-1 text-xs font-semibold ${performance.bg} ${performance.color}`}
                      >
                        {totalReviews > 0 ? avgRating.toFixed(1) : "0.0"}
                      </span>
                    </div>

                    <p className="text-xs text-grey">
                      {room.bedType?.replace(/Kings\b/i, "King")} • {room.roomSize} • Max{" "}
                      {room.maxGuests} {room.maxGuests === 1 ? "Guest" : "Guests"}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                    <p className="text-base font-semibold text-primary">
                      ₦{Number(room.basePrice || 0).toLocaleString()}
                      <span className="text-xs font-normal text-grey"> / Night</span>
                    </p>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => removeMutation.mutate(room._id)}
                        disabled={isRemoving}
                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-medium text-grey transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      >
                        {isRemoving ? "Removing..." : "Remove"}
                      </button>
                      <Link
                        to={`/all-rooms/${room._id}?slug=${room.slug}`}
                        className="btn-primary rounded-lg px-3.5 py-1.5 text-xs font-medium"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
