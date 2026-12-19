import { useState } from "react";
import { Icon } from "@iconify/react";
import { Link, useParams } from "react-router";
import toast from "react-hot-toast";
import { useGetBookingById } from "@/api/hooks/useBooking";
import { BookingByIdResponseBookings } from "@/api/hooks/types";
import { useListMyConversations } from "@/api/hooks/useChat";
import { formatDate, parseCalendarDate } from "@/utils/format-date";
import { snakeToSentence } from "@/utils/formatting";
import Messenger from "@/sections/active-reservations/messenger";

const FALLBACK_ROOM_IMAGE = "/image/room1.jpg";

type WifiCredentials = {
  ssid: string;
  password: string;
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
    default:
      return "border border-neutral-200 bg-neutral-100 text-neutral-500";
  }
};

const formatStayDate = (value?: string | Date) => {
  if (!value) return "--";
  const parsed = parseCalendarDate(value);
  if (!parsed) return formatDate(value).commaDateFormat || "--";
  const day = parsed.getDate().toString().padStart(2, "0");
  const month = parsed.toLocaleString("en-US", { month: "short" });
  const year = parsed.getFullYear();
  return `${day} ${month} ${year}`;
};

const MyStayPage = () => {
  const { id } = useParams();
  const { data: bookingDetails, isLoading, isError, refetch } = useGetBookingById(id);
  const booking: BookingByIdResponseBookings | undefined = bookingDetails?.booking;

  const isCheckedIn = ["checked-in", "checkedin"].includes(booking?.status ?? "");

  const { data: convData } = useListMyConversations();
  const bookingConversation = convData?.conversations?.find((c) => {
    const convBookingId = typeof c.bookingId === "string" ? c.bookingId : c.bookingId?._id;
    return convBookingId === id;
  });
  const unreadCount = bookingConversation?.unreadCount ?? 0;

  const [copiedPassword, setCopiedPassword] = useState(false);

  // Hotel-wide Wi-Fi source is not yet exposed by the backend Hotel/settings API.
  // Keep this typed for future integration without inventing or hardcoding credentials.
  const wifiCredentials = null as WifiCredentials | null;

  const handleCopyWifiPassword = async (password: string) => {
    try {
      await navigator.clipboard.writeText(password);
      setCopiedPassword(true);
      toast.success("Wi-Fi password copied");
      setTimeout(() => setCopiedPassword(false), 2000);
    } catch {
      toast.error("Unable to copy password");
    }
  };

  const handleOpenGeneralSupport = () => {
    const tawk = (window as unknown as { Tawk_API?: { maximize?: () => void } }).Tawk_API;
    if (tawk?.maximize) {
      tawk.maximize();
    } else {
      window.location.href =
        "mailto:support@charlsonluxuryhotels.com?subject=Guest%20Support%20Inquiry";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full animate-pulse space-y-5 lg:pl-5">
        <div className="flex items-center justify-between pt-1">
          <div className="h-5 w-32 rounded bg-neutral-200" />
          <div className="h-7 w-44 rounded-full bg-neutral-200" />
        </div>
        <div className="rounded-2xl border border-neutral-200/80 bg-light p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="size-16 rounded-xl bg-neutral-200" />
            <div className="space-y-2">
              <div className="h-6 w-48 rounded bg-neutral-200" />
              <div className="h-4 w-64 rounded bg-neutral-100" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-5">
            <div className="h-56 rounded-2xl border border-neutral-200/80 bg-light p-6" />
            <div className="h-40 rounded-2xl border border-neutral-200/80 bg-light p-6" />
          </div>
          <div className="hidden h-[500px] rounded-2xl border border-neutral-200/80 bg-light lg:block" />
        </div>
      </div>
    );
  }

  if (isError || !booking) {
    return (
      <div className="min-h-screen w-full space-y-4 lg:pl-5">
        <Link
          to="/dashboard/reservations"
          className="inline-flex items-center gap-1.5 pt-1 text-sm font-medium text-[#B08A3E] transition-colors hover:text-primary"
        >
          <Icon icon="lucide:chevron-left" className="size-4" />
          <span>Back to reservations</span>
        </Link>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-neutral-200/80 bg-light px-6 py-16 text-center shadow-sm">
          <div className="flex size-12 items-center justify-center rounded-full bg-[#FDF5E2] text-[#A87F2D]">
            <Icon icon="lucide:bed-double" className="size-6" />
          </div>
          <h1 className="font-lora mt-4 text-xl font-bold text-text">Stay details unavailable</h1>
          <p className="mt-1.5 max-w-md text-sm text-accent">
            We couldn&apos;t load an active reservation for this stay. You can return to your
            reservations or retry below.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-text transition hover:bg-neutral-50"
            >
              <Icon icon="lucide:refresh-cw" className="size-4" />
              <span>Retry</span>
            </button>
            <Link
              to="/dashboard/reservations"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white transition hover:bg-[#B89247]"
            >
              <span>View Reservations</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const roomImage = booking.roomTypeId?.images?.[0]?.url || FALLBACK_ROOM_IMAGE;
  const guestCount = Number(booking.numberOfGuests) || 1;
  const nightsCount = Number(booking.totalNights) || 1;
  const conciergeRoute = `/dashboard/reservations/details/${id}/my-stay/concierge`;
  const reportIssueRoute = id
    ? `/dashboard/support?bookingId=${encodeURIComponent(id)}#report-issue`
    : "/dashboard/support#report-issue";

  return (
    <div className="min-h-screen w-full space-y-5 lg:pl-5">
      {/* TOP BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <Link
          to={id ? `/dashboard/reservations/details/${id}` : "/dashboard/reservations"}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#B08A3E] transition-colors hover:text-primary"
        >
          <Icon icon="lucide:chevron-left" className="size-4" />
          <span>Back to booking details</span>
        </Link>

        <span className="inline-flex items-center rounded-full border border-[#E6D6B8] bg-[#F5ECD9] px-3.5 py-1 text-xs font-medium text-[#5C4B28]">
          My Stay ·{" "}
          {booking.roomId?.roomNumber ? `Room ${booking.roomId.roomNumber}` : "Reservation"}
        </span>
      </div>

      {/* SECTION A: STAY OVERVIEW */}
      <section className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <img
              src={roomImage}
              alt={booking.roomTypeId?.name || "Accommodation"}
              onError={(e) => {
                if (!e.currentTarget.src.endsWith(FALLBACK_ROOM_IMAGE)) {
                  e.currentTarget.src = FALLBACK_ROOM_IMAGE;
                }
              }}
              className="size-16 flex-shrink-0 rounded-xl bg-neutral-100 object-cover sm:size-20"
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-manrope truncate text-lg font-bold text-text sm:text-xl">
                  {booking.roomTypeId?.name || "Your Stay"}
                </h2>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${getSoftStatusBadgeClass(booking.status)}`}
                >
                  {snakeToSentence(booking.status || "N/A").toUpperCase()}
                </span>
              </div>
              <p className="mt-1 text-xs text-accent sm:text-sm">
                {booking.roomId?.roomNumber
                  ? `Room ${booking.roomId.roomNumber}`
                  : "Room assignment pending"}
                {booking.roomId?.floor ? ` · Floor ${booking.roomId.floor}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-neutral-200/70 pt-4 sm:flex sm:items-center sm:gap-6 sm:border-t-0 sm:pt-0">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-grey">Check-in</p>
              <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-text">
                {formatStayDate(booking.checkInDate)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-grey">
                Check-out
              </p>
              <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-text">
                {formatStayDate(booking.checkOutDate)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-grey">Guests</p>
              <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-text">
                {guestCount} Guest{guestCount > 1 ? "s" : ""}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wider text-grey">Duration</p>
              <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-text">
                {nightsCount} Night{nightsCount > 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN TWO-COLUMN BODY (LEFT: ASSISTANCE + ROOM ESSENTIALS, RIGHT: DESKTOP CONCIERGE PANEL) */}
      <div
        className={`grid grid-cols-1 gap-5 ${
          isCheckedIn ? "lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_420px]" : ""
        }`}
      >
        <div className="min-w-0 space-y-5">
          {/* SECTION B: ASSISTANCE */}
          <section className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
            <div className="border-b border-neutral-100 pb-3.5">
              <h2 className="font-lora text-lg font-bold text-text">Assistance</h2>
              <p className="mt-0.5 text-xs text-accent sm:text-sm">
                Reach our team for in-stay concierge help, maintenance issues, or general support.
              </p>
            </div>

            <div className="divide-y divide-neutral-100">
              {/* 1. Concierge Chat */}
              <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex size-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#FDF5E2] text-[#A87F2D]">
                    <Icon icon="lucide:message-square-text" className="size-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-manrope text-sm font-semibold text-text">
                        Concierge Chat
                      </h3>
                      {isCheckedIn && unreadCount > 0 && (
                        <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-white">
                          {unreadCount} new
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-accent">
                      {isCheckedIn
                        ? "Direct real-time messaging with our shared hotel concierge desk for your stay."
                        : "Available once your reservation is checked in."}
                    </p>
                  </div>
                </div>

                {isCheckedIn ? (
                  <Link
                    to={conciergeRoute}
                    className="inline-flex flex-shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-white transition hover:bg-[#B89247] lg:hidden"
                  >
                    <span>Open Chat</span>
                    <Icon icon="lucide:chevron-right" className="size-4" />
                  </Link>
                ) : (
                  <span className="inline-flex flex-shrink-0 items-center rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-medium text-grey">
                    Check-in required
                  </span>
                )}

                {isCheckedIn && (
                  <span className="hidden flex-shrink-0 items-center gap-1.5 rounded-full border border-[#E6D6B8] bg-[#FDF5E2] px-3 py-1 text-xs font-medium text-[#8A6722] lg:inline-flex">
                    <span className="size-1.5 rounded-full bg-emerald-500" />
                    <span>Active on right</span>
                  </span>
                )}
              </div>

              {/* 2. Report an Issue */}
              <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex size-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#713D3B]/10 text-secondary">
                    <Icon icon="lucide:clipboard-list" className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-manrope text-sm font-semibold text-text">
                      Report an Issue
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-accent">
                      Submit a maintenance or room issue ticket linked directly to this booking.
                    </p>
                  </div>
                </div>

                <Link
                  to={reportIssueRoute}
                  className="inline-flex flex-shrink-0 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-text transition hover:border-primary/60 hover:bg-neutral-50"
                >
                  <span>Submit Ticket</span>
                  <Icon icon="lucide:arrow-up-right" className="size-3.5 text-accent" />
                </Link>
              </div>

              {/* 3. General Support */}
              <div className="flex flex-col items-center justify-between gap-3 pt-4 md:flex-row">
                <div className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex size-10 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-text">
                    <Icon icon="lucide:headphones" className="size-5" />
                  </div>
                  <div>
                    <h3 className="font-manrope text-sm font-semibold text-text">
                      General Support
                    </h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-accent">
                      Connect with our 24/7 front desk live chat or browse the Support & Help Desk.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={handleOpenGeneralSupport}
                    className="inline-flex flex-shrink-0 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-text transition hover:border-primary/60 hover:bg-neutral-50"
                  >
                    <Icon icon="lucide:message-circle" className="size-3.5 text-primary" />
                    <span>Live Support</span>
                  </button>
                  <Link
                    to="/dashboard/support"
                    className="inline-flex flex-shrink-0 items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs font-medium text-[#A87F2D] transition hover:bg-[#FDF5E2]"
                  >
                    <span>Help Desk</span>
                    <Icon icon="lucide:chevron-right" className="size-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* SECTION C: ROOM ESSENTIALS (WI-FI) */}
          <section className="rounded-2xl border border-neutral-200/80 bg-light p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-3.5">
              <div>
                <h2 className="font-lora text-lg font-bold text-text">Room Essentials</h2>
                <p className="mt-0.5 text-xs text-accent sm:text-sm">
                  Complimentary hotel-wide Wi-Fi access during your stay.
                </p>
              </div>
              <div className="flex size-9 flex-shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-primary">
                <Icon icon="lucide:wifi" className="size-5" />
              </div>
            </div>

            {wifiCredentials ? (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/70 px-4 py-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-grey">
                    Network Name (SSID)
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-text">
                    {wifiCredentials.ssid}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50/70 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-grey">
                      Password
                    </p>
                    <p className="mt-1 truncate font-mono text-sm font-semibold text-text">
                      {wifiCredentials.password}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyWifiPassword(wifiCredentials.password)}
                    className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-text transition hover:border-primary/60 hover:bg-neutral-50"
                  >
                    <Icon
                      icon={copiedPassword ? "lucide:check" : "lucide:copy"}
                      className="size-3.5 text-primary"
                    />
                    <span>{copiedPassword ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-text">
                    Hotel Wi-Fi details available at Front Desk
                  </p>
                  <p className="text-xs leading-relaxed text-accent">
                    Wi-Fi credentials are not yet configured in your online portal. Please check
                    your welcome card or message Concierge for the current network name and
                    password.
                  </p>
                </div>
                {isCheckedIn && (
                  <Link
                    to={conciergeRoute}
                    className="inline-flex flex-shrink-0 items-center justify-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-medium text-text transition hover:border-primary/60 lg:hidden"
                  >
                    <span>Ask Concierge</span>
                  </Link>
                )}
              </div>
            )}
          </section>
        </div>

        {/* DESKTOP CONCIERGE CHAT SIDE PANEL (ONLY WHEN CHECKED IN) */}
        {isCheckedIn && (
          <aside className="hidden lg:block">
            <div className="sticky top-24 h-[600px]">
              <Messenger
                bookingId={id}
                className="h-full min-h-[560px] rounded-2xl border border-neutral-200/80 shadow-sm"
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

export default MyStayPage;
