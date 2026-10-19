export interface RatingPerformance {
  text: string;
  color: string;
  bg: string;
}

/**
 * Returns descriptive badge styling and text for review ratings.
 * Avoids mislabeling unrated entities as "Poor" and ensures uniform color coding.
 */
export function getRatingPerformance(avgRating: number, totalReviews: number): RatingPerformance {
  if (totalReviews === 0 || !avgRating || isNaN(avgRating)) {
    return { text: "No reviews", color: "text-gray-500", bg: "bg-gray-100" };
  }
  if (avgRating >= 4.0) {
    return { text: "Excellent", color: "text-sky-500", bg: "bg-sky-100" };
  }
  if (avgRating >= 3.0) {
    return { text: "Good", color: "text-green-500", bg: "bg-green-100" };
  }
  if (avgRating >= 2.0) {
    return { text: "Average", color: "text-amber-500", bg: "bg-amber-100" };
  }
  return { text: "Poor", color: "text-red-500", bg: "bg-red-100" };
}

/**
 * Formats review counts with correct pluralization (e.g. "1 Review", "4 Reviews").
 */
export function formatReviewCount(count: number): string {
  return `${count} ${count === 1 ? "Review" : "Reviews"}`;
}
