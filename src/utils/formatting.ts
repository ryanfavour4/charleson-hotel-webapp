export const getInitials = (fullName: string) => {
  const allNames = fullName.trim().split(" ");
  const initials = allNames.reduce((acc, curr, index) => {
    if (index === 0 || index === allNames.length - 1) {
      acc = `${acc}${curr.charAt(0).toUpperCase()}`;
    }
    return acc;
  }, "");
  return initials;
};

/**
 * Converts a snake_case string into sentence case.
 */
export const snakeToSentence = (value: string): string => {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const normalized = trimmed
    .replace(/_+/g, " ")
    .replace(/\s+/g, " ");

  const lower = normalized.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

/**
 * Resolves a trimmed full name from a booking's primary guest entry.
 */
export const getGuestFullName = (
  guests?: Array<{ firstName?: string | null; lastName?: string | null }> | null,
): string => {
  const primaryGuest = guests?.[0];
  if (!primaryGuest) return "";
  return [primaryGuest.firstName, primaryGuest.lastName]
    .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
    .map((part) => part.trim())
    .join(" ");
};

/**
 * Joins all non-empty guest names on a booking, falling back when none exist.
 */
export const getAllGuestNames = (
  guests?: Array<{ firstName?: string | null; lastName?: string | null }> | null,
  fallback = "Guest",
): string => {
  if (!Array.isArray(guests) || guests.length === 0) return fallback;
  const names = guests
    .map((guest) =>
      [guest?.firstName, guest?.lastName]
        .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
        .map((part) => part.trim())
        .join(" "),
    )
    .filter((name) => name.length > 0);
  return names.length > 0 ? names.join(", ") : fallback;
};

/**
 * Resolves all staying guest names for a reservation:
 * For account-based bookings, the account holder (`userId.fullName`) is the primary guest
 * followed by any deduplicated additional guests; for manual bookings without `userId`,
 * uses `guests[]`.
 */
export const getReservationGuestNames = (
  booking?: {
    userId?: { fullName?: string | null } | null;
    guests?: Array<{ firstName?: string | null; lastName?: string | null }> | null;
  } | null,
  fallback = "Guest",
): string => {
  const names: string[] = [];
  const seen = new Set<string>();

  const addName = (raw?: string | null) => {
    const trimmed = typeof raw === "string" ? raw.trim() : "";
    if (!trimmed) return;
    const key = trimmed.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    names.push(trimmed);
  };

  addName(booking?.userId?.fullName);

  if (Array.isArray(booking?.guests)) {
    for (const guest of booking.guests) {
      const fullName = [guest?.firstName, guest?.lastName]
        .filter((part): part is string => typeof part === "string" && part.trim().length > 0)
        .map((part) => part.trim())
        .join(" ");
      addName(fullName);
    }
  }

  return names.length > 0 ? names.join(", ") : fallback;
};

/**
 * Formats a readable meal plan summary from booking meal flags.
 */
export const getMealPlanLabel = (booking?: {
  allInclusive?: boolean;
  breakfast?: boolean;
  dinner?: boolean;
} | null): string => {
  if (booking?.allInclusive) return "All Inclusive (All meals included)";
  if (booking?.breakfast && booking?.dinner) return "Half Board (Breakfast + Dinner)";
  if (booking?.breakfast) return "Breakfast only";
  if (booking?.dinner) return "Dinner only";
  return "No meal plan selected";
};

/**
 * Derives consistent invoice figures that reconcile room rate, meal plan charges, and booking total.
 */
export const getInvoiceBreakdown = (booking?: {
  _id?: string;
  totalNights?: number;
  numberOfGuests?: number;
  pricePerNight?: number;
  amount?: number;
  allInclusive?: boolean;
  breakfast?: boolean;
  dinner?: boolean;
  roomTypeId?: {
    breakfastPrice?: number;
    dinnerPrice?: number;
    allInclusivePrice?: number;
    name?: string;
  } | null;
} | null) => {
  const nights = Math.max(1, Number(booking?.totalNights) || 1);
  const guestCount = Math.max(1, Number(booking?.numberOfGuests) || 1);
  const pricePerNight = Number(booking?.pricePerNight) || 0;
  const roomSubtotal = pricePerNight * nights;
  const totalAmount = Number(booking?.amount) || roomSubtotal;

  const hasMealPlan = Boolean(booking?.allInclusive || booking?.breakfast || booking?.dinner);
  let mealsPerGuestPerNight = 0;
  if (booking?.allInclusive) {
    mealsPerGuestPerNight = Number(booking?.roomTypeId?.allInclusivePrice) || 0;
  } else {
    if (booking?.breakfast) mealsPerGuestPerNight += Number(booking?.roomTypeId?.breakfastPrice) || 0;
    if (booking?.dinner) mealsPerGuestPerNight += Number(booking?.roomTypeId?.dinnerPrice) || 0;
  }

  const computedMealsTotal = hasMealPlan ? mealsPerGuestPerNight * guestCount * nights : 0;
  // Reconcile stored booking amount cleanly when meal plan prices changed or were omitted on list payloads.
  const mealsSubtotal = hasMealPlan
    ? computedMealsTotal > 0 && roomSubtotal + computedMealsTotal === totalAmount
      ? computedMealsTotal
      : Math.max(0, totalAmount - roomSubtotal)
    : 0;
  const mealsUnitPerNight = nights > 0 ? mealsSubtotal / nights : mealsSubtotal;
  const subtotal = roomSubtotal + mealsSubtotal;
  const invoiceNumber = booking?._id ? `INV-${String(booking._id).slice(-8).toUpperCase()}` : "INV---";

  return {
    nights,
    guestCount,
    pricePerNight,
    roomSubtotal,
    hasMealPlan,
    mealPlanLabel: getMealPlanLabel(booking),
    mealsSubtotal,
    mealsUnitPerNight,
    subtotal,
    totalAmount,
    invoiceNumber,
  };
};

/**
 * Resolves an accurate invoice document subtitle reflecting booking and payment status.
 */
export const getInvoiceSubtitle = (
  booking?: { status?: string; paymentStatus?: string } | null,
): string => {
  if (!booking) return "Booking Confirmation";
  if (booking.status === "hold") return "Reservation on Hold";
  if (booking.status === "cancelled") return "Cancelled Reservation";
  if (
    booking.status === "pending" ||
    booking.paymentStatus === "not-paid" ||
    booking.paymentStatus === "failed"
  ) {
    return "Reservation Pending Payment";
  }
  if (booking.status === "checked-out") return "Booking Invoice";
  return "Booking Confirmation";
};

/**
 * Resolves invoice title (e.g. PRO-FORMA INVOICE for reservations on hold).
 */
export const getInvoiceHeading = (
  booking?: { status?: string; paymentStatus?: string } | null,
): string => {
  if (booking?.status === "hold") return "PRO-FORMA INVOICE";
  return "INVOICE";
};
