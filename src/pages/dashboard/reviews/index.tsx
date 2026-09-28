import { useState } from "react";
import EmptyState from "./empty-state";
import WriteReview from "./write-review";
import { Icon } from "@iconify/react";
import { useAuthStore } from "@/store/auth";
import { useGetAllReviews } from "@/api/hooks/useReviews";
import { Review } from "@/api/hooks/types";
import { formatDate } from "@/utils/format-date";
import { Link } from "react-router";

// --- TypeScript Interfaces matching Backend Payload ---
// Helper to get descriptive rating label
const getRatingLabel = (rating: number): string => {
  if (rating >= 5) return "Excellent";
  if (rating >= 4) return "Very Good";
  if (rating >= 3) return "Average";
  if (rating >= 2) return "Poor";
  return "Terrible";
};

const ReviewsPage = () => {
  const { auth } = useAuthStore();
  const { data, isLoading, isError, refetch } = useGetAllReviews({
    userId: auth?.user?._id,
    page: 1,
    limit: 10,
  });
  const reviews = data?.reviews || [];
  const [reviewModal, setReviewModal] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] w-full items-center justify-center lg:ml-4">
        <Icon icon="line-md:loading-loop" className="size-10 text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[200px] w-full flex-col items-center justify-center gap-2 text-error lg:ml-4">
        <p>Uh oh!</p>
        <button
          onClick={() => refetch()}
          className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col rounded-2xl rounded-tl-lg bg-light px-6 py-6 lg:ml-4">
      <div className="flex w-full flex-col items-start justify-between pb-6 md:flex-row md:items-center md:pb-0">
        <div className="flex flex-col gap-1 pb-6">
          <h2 className="text-2xl font-bold">Reviews</h2>
          <p className="text-grey">
            Tell us your experience, tell us how your stay was to help serve you better
          </p>
        </div>
        <button className="btn-primary w-fit rounded-xl px-5" onClick={() => setReviewModal(true)}>
          <span>
            <Icon icon={"lucide:plus"} />
          </span>
          Write a review
        </button>
      </div>
      <section className="">
        {reviewModal && (
          <WriteReview onCancel={() => setReviewModal(false)} reviewModal={reviewModal} />
        )}
        {reviews.length > 0 ? (
          <AllReviews reviews={reviews} />
        ) : (
          <EmptyState openModal={() => setReviewModal(true)} />
        )}
      </section>
    </div>
  );
};

export default ReviewsPage;

type Props = {
  reviews: Review[];
};

export const AllReviews = ({ reviews }: Props) => {
  return (
    <div className="flex w-full flex-col gap-4 divide-y rounded-2xl bg-light md:p-6 md:shadow-sm">
      {reviews.map((rev) => (
        <div
          key={rev._id}
          className="flex w-full items-start justify-between border-b border-neutral-200 pb-6 last:border-none last:pb-0"
        >
          <div className="flex w-full flex-col items-start gap-4 md:flex-row">
            {/* User Avatar */}
            {rev.userId?.avatar ? (
              <img
                className="size-16 shrink-0 rounded-2xl bg-secondary object-cover md:size-24"
                src={rev.userId.avatar}
                alt={rev.userId.fullName}
              />
            ) : (
              <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary md:size-20">
                {rev.userId?.fullName?.charAt(0) || "U"}
              </div>
            )}

            {/* Review Content */}
            <div className="flex flex-col items-start gap-2">
              <p>
                You reviewed{" "}
                <Link
                  to={`/all-rooms/${rev.roomTypeId?._id}?slug=${rev.roomTypeId?.slug}`}
                  className="cursor-pointer text-primary underline"
                >
                  {rev.roomTypeId?.name}
                </Link>
              </p>
              <div className="flex items-center gap-2">
                <p className="font-semibold text-dark">
                  {rev.userId?.fullName || "Anonymous Guest"}
                </p>
                <span className="text-xs text-neutral-400">•</span>
                <p className="text-sm text-primary">{formatDate(rev.createdAt).commaDateFormat}</p>
              </div>

              {/* Rating & Badge */}
              <div className="flex items-center gap-2 text-blue-900">
                <p className="rounded-l-full rounded-br-full border border-blue-900 bg-neutral-100 px-2.5 py-0.5 text-xs font-semibold">
                  {rev.rating.toFixed(1)}
                </p>
                <p className="text-sm font-semibold">{getRatingLabel(rev.rating)}</p>

                {/* Star Icons */}
                <div className="ml-2 flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Icon
                      key={i}
                      icon={i < rev.rating ? "ri:star-fill" : "ri:star-line"}
                      className="size-4"
                    />
                  ))}
                </div>
              </div>

              {/* Comment Text */}
              <div className="mt-1 flex items-start gap-2">
                <Icon
                  icon={"heroicons:chat-bubble-bottom-center-text"}
                  className="mt-1 size-5 shrink-0 text-primary"
                />
                <p className="text-sm leading-relaxed text-neutral-700">{rev.comment}</p>
              </div>
            </div>
          </div>

          <Icon
            icon={"ri:more-2-line"}
            className="size-6 shrink-0 cursor-pointer text-neutral-400 hover:text-dark"
          />
        </div>
      ))}
    </div>
  );
};
