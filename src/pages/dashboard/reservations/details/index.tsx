import { Icon } from "@iconify/react";
import { Link, useParams } from "react-router";
import { useEffect, useMemo, useState } from "react";
import { formatDate, parseCalendarDate } from "@/utils/format-date";
import { LoadingPopUp } from "@/layout/loading";
import { Invoice } from "@/components/invoice";
import toast from "react-hot-toast";
import { generateInvoiceHTML } from "@/utils/generate-invoice-html";
import { useEditBookingStatus, useGetBookingById } from "@/api/hooks/useBooking";
import { getIconByWord } from "@/utils/get-icon-by-word";
import { BookingByIdResponseBookings } from "@/api/hooks/types";
import SkeletonLoader from "./skeleton-loader";
import { getReservationGuestNames, snakeToSentence } from "@/utils/formatting";
import ConciergeOptions from "../../../../sections/active-reservations/concierge-options";
import AlertBanner from "@/components/alert-banner/page";
import { useInitializePayment } from "@/api/hooks/usePayment";
import EditBookingModal from "./edit-booking-modal";

const FALLBACK_ROOM_IMAGE = "/image/room1.jpg";
const DEFAULT_HOTEL_LOCATION = "Charleson Luxury Hotel area, Ozuaha";
const HOTEL_MAPS_URL = "https://maps.google.com/?q=Charleson+Luxury+Hotel";

const formatNgn = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(value);

const formatDayMonthYear = (date: Date | null) => {
  if (!date) return "--";
  const day = date.getDate().toString().padStart(2, "0");
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

const formatDisplayTime = (date: Date | null) => {
  if (!date) return "--";
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getSoftStatusBadgeClass = (status?: string) => {
  switch (status) {
    case "confirmed":
      return "border border-emerald-200/80 bg-emerald-50 text-emerald-700";
    case "pending":
      return "border border-amber-200/80 bg-amber-50 text-amber-700";
    case "hold":
      return "border border-[#EEDDB5] bg-[#FDF5E2] text-[#A87F2D]";
    case "cancelled":
      return "border border-red-200/80 bg-red-50 text-red-600";
    case "checked-in":
    case "checkedin":
      return "border border-blue-200/80 bg-blue-50 text-blue-700";
    case "checked-out":
    case "checkedout":
      return "border border-neutral-200 bg-neutral-100 text-neutral-600";
    case "no-show":
    case "noshow":
      return "border border-orange-200/80 bg-orange-50 text-orange-700";
    case "expired":
    default:
      return "border border-neutral-200 bg-neutral-100 text-neutral-500";
  }
};

const ReservationDetailsPage = () => {
  const { id } = useParams();

  const { data: bookingDetails, isLoading } = useGetBookingById(id);
  const { mutate, isPending } = useEditBookingStatus();
  const { mutate: initializePayment, isPending: isInitializingPayment } = useInitializePayment();
  const [showInvoice, setShowInvoice] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const bookings: BookingByIdResponseBookings | undefined = bookingDetails?.booking;

  const [openConciergeOptions, setOpenConciergeOptions] = useState(false);
  const [openConfirmCancel, setOpenConfirmCancel] = useState(false);
  const [openEditBooking, setOpenEditBooking] = useState(false);

  const [verifyPaymentModal, setVerifypaymentModal] = useState(false);
  // Determine what action buttons to show
  const showCancelButton = ["pending", "confirmed", "hold"].includes(bookings?.status ?? "");
  const showRoomServiceButton = ["checkedin", "checked-in"].includes(bookings?.status ?? "");
  const canEditBooking =
    ["pending", "hold"].includes(bookings?.status ?? "") && bookings?.paymentStatus !== "paid";

  const MealPlan = useMemo(() => {
    if (bookings?.allInclusive) return "All Inclusive (All meals included)";
    if (bookings?.breakfast && bookings?.dinner) return "Half Board (Breakfast + Dinner)";
    if (bookings?.breakfast) return "Breakfast only";
    if (bookings?.dinner) return "Dinner only";
    return "No meal plan selected";
  }, [bookings?.allInclusive, bookings?.breakfast, bookings?.dinner]);

  // 2. Meal Calculations
  const guestCount = Number(bookings?.numberOfGuests) || 1;

  // Total Meal Cost = (Price per guest * Number of guests) * Number of nights
  const mealsTotal = useMemo(() => {
    let mealsTotalPerDay = 0;

    if (bookings?.allInclusive) {
      mealsTotalPerDay = bookings?.roomTypeId?.allInclusivePrice ?? 0;
    } else {
      if (bookings?.breakfast) mealsTotalPerDay += bookings?.roomTypeId?.breakfastPrice ?? 0;
      if (bookings?.dinner) mealsTotalPerDay += bookings?.roomTypeId?.dinnerPrice ?? 0;
    }

    return mealsTotalPerDay * guestCount * (bookings?.totalNights || 0);
  }, [
    bookings?.allInclusive,
    bookings?.breakfast,
    bookings?.dinner,
    bookings?.roomTypeId?.allInclusivePrice,
    bookings?.roomTypeId?.breakfastPrice,
    bookings?.roomTypeId?.dinnerPrice,
    bookings?.totalNights,
    guestCount,
  ]);

  const handleDownload = (booking: BookingByIdResponseBookings) => {
    try {
      setIsDownloading(true);
      const html = generateInvoiceHTML(booking);
      const w = window.open("", "_blank");
      if (!w) {
        toast.error("Popup blocked. Allow popups and try again.");
        setIsDownloading(false);
        return;
      }
      w.document.open();
      w.document.write(html);
      w.document.close();
      // window in the new tab will auto-print and close (handled in the generated HTML)
    } catch (error) {
      console.error(error);
      toast.error("Failed to download, try again");
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    if (bookings?.status === "pending" || bookings?.status === "hold") {
      setVerifypaymentModal(true);
    }
  }, [bookings]);

  if (isLoading || !bookings) return <SkeletonLoader />;

  const checkInDateObj = parseCalendarDate(bookings.checkInDate);
  const checkOutDateObj = parseCalendarDate(bookings.checkOutDate);

  const compactDateRange = (() => {
    if (checkInDateObj && checkOutDateObj) {
      const inMonth = checkInDateObj.toLocaleString("en-US", { month: "short" });
      const inDay = checkInDateObj.getDate();
      const inYear = checkInDateObj.getFullYear();
      const outMonth = checkOutDateObj.toLocaleString("en-US", { month: "short" });
      const outDay = checkOutDateObj.getDate();
      const outYear = checkOutDateObj.getFullYear();

      if (inYear === outYear) {
        return `${inMonth} ${inDay} - ${outMonth} ${outDay}, ${outYear}`;
      }
      return `${inMonth} ${inDay}, ${inYear} - ${outMonth} ${outDay}, ${outYear}`;
    }
    return formatDate(bookings.checkInDate).commaDateFormat || "--";
  })();

  const roomSubtotal = (bookings?.pricePerNight || 0) * (bookings?.totalNights || 0);
  const subtotal = roomSubtotal + (mealsTotal || 0);
  const roomImage = bookings?.roomTypeId?.images?.[0]?.url || FALLBACK_ROOM_IMAGE;
  const roomTags = bookings?.roomTypeId?.tags ?? [];
  const roomAmenities = bookings?.roomTypeId?.amenities ?? [];
  const locationAddress = bookings?.hotelId?.address?.trim() || DEFAULT_HOTEL_LOCATION;
  const hasGuestDetails = Boolean(bookings?.userId || (bookings?.guests?.length ?? 0) > 0);
  const hasLeftActions = showCancelButton || showRoomServiceButton;

  return (
    <div className="min-h-screen w-full space-y-4 lg:pl-5">
      {isPending && <LoadingPopUp />}
      {isInitializingPayment && <LoadingPopUp />}
      {openConciergeOptions && <ConciergeOptions onClose={() => setOpenConciergeOptions(false)} />}
      {canEditBooking && (
        <EditBookingModal
          booking={bookings}
          isOpen={openEditBooking}
          onClose={() => setOpenEditBooking(false)}
        />
      )}
      {openConfirmCancel && (
        <AlertBanner
          icon={<Icon icon={"typcn:warning-outline"} color="#f00" fontSize={40} />}
          closeModal={() => setOpenConfirmCancel(false)}
          description="Are you sure you want to cancel this booking? This action cannot be undone."
          title="Cancel Booking?"
          buttonText="Cancel Booking"
          buttonFunction={() =>
            mutate(
              { bookingId: id, status: "cancelled" },
              {
                onSuccess: () => {
                  toast.success("This Booking has been cancelled successfully!");
                  setOpenConfirmCancel(false);
                },
              },
            )
          }
        />
      )}
      {verifyPaymentModal && (
        <AlertBanner
          icon={<Icon icon={"lucide:badge-check"} color="#4FBF67" fontSize={40} />}
          closeModal={() => setVerifypaymentModal(false)}
          title="Complete or Retry Payment"
          description="Proceed to Flutterwave to securely complete payment or retry a failed transaction for this reservation."
          buttonText="Proceed to Flutterwave"
          buttonFunction={() =>
            initializePayment(
              {
                method: "flutterwave",
                roomBookingId: bookings._id,
                metadata: {
                  notes: bookings?.notes,
                },
              },
              {
                onSuccess: (res) => {
                  setOpenConfirmCancel(false);
                  window.location.href = res.data.data.link;
                },
              },
            )
          }
        />
      )}

      {/* BOOKING PAGE HEADER */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Link
          to={"/dashboard/reservations"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B08A3E] transition-colors hover:text-primary"
        >
          <Icon icon="lucide:chevron-left" className="size-4" />
          <span>Back to trips</span>
        </Link>

        <span className="inline-flex max-w-full items-center break-all rounded-full border border-[#E6D6B8] bg-[#F5ECD9] px-3.5 py-1 text-xs font-medium text-[#5C4B28]">
          ID: {bookings?._id || "----"}
        </span>
      </div>

      {/* BOOKING SUMMARY CARD */}
      <section className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-0">
          {/* Left: Thumbnail, room name and compact stay pill */}
          <div className="flex min-w-0 flex-1 items-center gap-4 lg:pr-6">
            <img
              src={roomImage}
              alt={bookings?.roomTypeId?.name || "Booked room"}
              onError={(e) => {
                if (!e.currentTarget.src.endsWith(FALLBACK_ROOM_IMAGE)) {
                  e.currentTarget.src = FALLBACK_ROOM_IMAGE;
                }
              }}
              className="size-20 flex-shrink-0 rounded-xl bg-neutral-100 object-cover"
            />
            <div className="min-w-0">
              <h2 className="font-manrope truncate text-lg font-bold text-text sm:text-xl">
                {bookings?.roomTypeId?.name || "N/A"}
              </h2>
              <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-full border border-neutral-200/70 bg-neutral-100 px-3 py-1 text-xs font-medium text-accent">
                <span>
                  {bookings?.numberOfGuests
                    ? `${bookings.numberOfGuests} Adult${bookings.numberOfGuests > 1 ? "s" : ""}`
                    : "1 Adult"}
                </span>
                <span aria-hidden="true">·</span>
                <span>{compactDateRange}</span>
              </div>
            </div>
          </div>

          {/* Center: Check-in / Check-out */}
          <div className="flex items-center justify-between gap-4 border-t border-neutral-200/70 pt-4 sm:justify-start sm:gap-8 lg:border-l lg:border-t-0 lg:px-8 lg:py-1">
            <div>
              <p className="text-xs font-medium text-grey">Check-in</p>
              <p className="mt-1 whitespace-nowrap text-base font-bold text-text">
                {formatDayMonthYear(checkInDateObj)}
              </p>
              <div className="mt-1 flex items-center gap-1 text-xs text-grey">
                <Icon icon="lucide:clock" className="size-3.5 flex-shrink-0" />
                <span>{formatDisplayTime(checkInDateObj)}</span>
              </div>
            </div>

            <Icon
              icon="lucide:arrow-left-right"
              className="size-4 flex-shrink-0 text-neutral-400"
              aria-hidden="true"
            />

            <div>
              <p className="text-xs font-medium text-grey">Check-out</p>
              <p className="mt-1 whitespace-nowrap text-base font-bold text-text">
                {formatDayMonthYear(checkOutDateObj)}
              </p>
              <div className="mt-1 flex items-center gap-1 text-xs text-grey">
                <Icon icon="lucide:clock" className="size-3.5 flex-shrink-0" />
                <span>{formatDisplayTime(checkOutDateObj)}</span>
              </div>
            </div>
          </div>

          {/* Right: Status badge + Rooms / Nights */}
          <div className="flex flex-row items-center justify-between gap-4 border-t border-neutral-200/70 pt-4 lg:min-w-[148px] lg:flex-col lg:justify-center lg:gap-2.5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <span
              className={`inline-flex items-center rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${getSoftStatusBadgeClass(bookings?.status)}`}
            >
              {snakeToSentence(bookings?.status ?? "N/A").toUpperCase()}
            </span>

            <div className="flex items-end gap-3">
              <div className="flex flex-col items-center">
                <span className="text-xs text-grey">Rooms</span>
                <span className="mt-0.5 text-xl font-bold leading-none text-text">1</span>
              </div>
              <span className="pb-0.5 text-lg font-light text-neutral-300">/</span>
              <div className="flex flex-col items-center">
                <span className="text-xs text-grey">Nights</span>
                <span className="mt-0.5 text-xl font-bold leading-none text-text">
                  {bookings?.totalNights || 1}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TWO-COLUMN INFORMATION SECTION */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Left Card: About this property */}
        <section className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
          <div className="flex h-full flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
              <div>
                <h3 className="font-manrope text-base font-bold text-text sm:text-lg">
                  About this property
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-text">
                  {roomTags.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span>{tag}</span>
                      <span className="text-neutral-400" aria-hidden="true">
                        ·
                      </span>
                    </span>
                  ))}
                </div>

                {bookings?.roomTypeId?.description && (
                  <p className="mt-2 text-sm leading-relaxed text-accent">
                    {bookings.roomTypeId.description}
                  </p>
                )}
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Icon
                  icon="lucide:map-pin"
                  className="mt-0.5 size-4 flex-shrink-0 text-text"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold text-text">Location</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-accent">{locationAddress}</p>
                </div>
              </div>
            </div>

            <div className="relative h-48 w-full flex-shrink-0 overflow-hidden rounded-xl border border-neutral-200/80 bg-neutral-100 sm:h-44 sm:w-48 xl:w-56">
              <iframe
                title="Charleson Luxury Hotel Location Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3094.9755131948696!2d6.975745873651546!3d4.969889895006313!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1069d1031d425d4d%3A0xed4e4519f0ef963c!2sCharleson%20Luxury%20Hotel!5e1!3m2!1sen!2sng!4v1765180779579!5m2!1sen!2sng"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full w-full border-0"
              />
              <a
                href={HOTEL_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1 text-xs font-medium text-text shadow-sm backdrop-blur-sm transition hover:bg-white"
              >
                <span>Maps</span>
                <Icon icon="lucide:external-link" className="size-3 text-accent" />
              </a>
            </div>
          </div>
        </section>

        {/* Right Card: Price Breakdown */}
        <section className="flex flex-col justify-between rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
          <div>
            <h3 className="font-manrope text-base font-bold text-text sm:text-lg">
              Price Breakdown
            </h3>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex items-start justify-between gap-4">
                <span className="text-accent">1 unit</span>
                <span className="whitespace-nowrap font-semibold tabular-nums text-text">
                  {formatNgn(roomSubtotal)}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-accent">Meal Price ({MealPlan})</span>
                <span className="whitespace-nowrap font-semibold tabular-nums text-text">
                  {formatNgn(mealsTotal || 0)}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="text-accent">Subtotal</span>
                <span className="whitespace-nowrap font-semibold tabular-nums text-text">
                  {formatNgn(subtotal)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4 border-t border-neutral-200/80 pt-4">
            <span className="text-base font-bold text-primary">Total Price</span>
            <span className="whitespace-nowrap text-lg font-bold tabular-nums text-primary">
              {formatNgn(bookings?.amount || 0)}
            </span>
          </div>
        </section>
      </div>

      {/* GUEST & BOOKING INFORMATION + ACTION BAR */}
      <section className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
        <h3 className="font-manrope text-base font-bold text-text sm:text-lg">
          Guest & Booking Information
        </h3>

        <div className="mt-3.5 space-y-2 text-sm text-accent">
          {hasGuestDetails && (
            <p>
              <span className="font-semibold text-text">Guest name(s):</span>{" "}
              {getReservationGuestNames(bookings, "--")}
              {bookings?.roomTypeId?.maxGuests ? (
                <span> / for max. {bookings.roomTypeId.maxGuests} people</span>
              ) : null}
            </p>
          )}

          <p>
            <span className="font-semibold text-text">Meal Plan:</span>{" "}
            {MealPlan || "No meal plan selected"}
          </p>

          {roomAmenities.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              {roomAmenities.map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200/80 bg-neutral-50 px-3 py-1 text-xs font-medium capitalize text-accent"
                >
                  <Icon
                    icon={getIconByWord(amenity) || "mdi:check-circle"}
                    className="size-3.5 text-primary"
                  />
                  <span>{amenity}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* ACTION BAR */}
        <div
          className={`mt-6 flex flex-col gap-3 border-t border-neutral-100 pt-5 sm:flex-row sm:items-center ${
            hasLeftActions ? "sm:justify-between" : "sm:justify-end"
          }`}
        >
          {hasLeftActions && (
            <div className="flex flex-wrap items-center gap-3">
              {showCancelButton && (
                <button
                  type="button"
                  className="inline-flex items-center justify-center rounded-lg border border-[#E8A59E] bg-white px-4 py-2 text-xs font-medium text-error transition hover:bg-red-50 disabled:cursor-not-allowed sm:text-sm"
                  onClick={() => setOpenConfirmCancel(true)}
                >
                  Cancel Booking
                </button>
              )}

              {showRoomServiceButton && (
                <button
                  type="button"
                  onClick={() => setOpenConciergeOptions(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#916001] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#7A5001] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                  <Icon icon="lucide:bell-concierge" className="size-4" />
                  <span>My Stay</span>
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 sm:justify-end">
            {canEditBooking && (
              <button
                type="button"
                onClick={() => setOpenEditBooking(true)}
                className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-accent transition hover:bg-neutral-50 sm:text-sm"
              >
                Edit Booking
              </button>
            )}
            <button
              type="button"
              onClick={() => handleDownload(bookings)}
              disabled={isDownloading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-[#B89247] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
            >
              <Icon
                icon={isDownloading ? "eos-icons:loading" : "lucide:download"}
                className="size-4"
              />
              <span>{isDownloading ? "Downloading..." : "Download Invoice"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Hidden Invoice Component for PDF Generation */}
      {showInvoice && bookings && (
        <div
          id="invoice-print-content"
          style={{
            position: "absolute",
            left: "-9999px",
            top: 0,
            width: "210mm",
            overflow: "visible",
          }}
        >
          <Invoice booking={bookings} onClose={() => setShowInvoice(false)} />
        </div>
      )}
    </div>
  );
};

export default ReservationDetailsPage;
