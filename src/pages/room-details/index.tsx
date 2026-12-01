import { Link, useParams } from "react-router";
import { useState, useEffect } from "react";
import Navbar from "@/layout/top-nav-bar";
import { Icon } from "@iconify/react";
import Footer from "@/layout/footer";
import { useNavigate } from "react-router";
import { useGetRoomsTypesById } from "@/api/hooks/useRoom";
import ReviewAndTestimony from "@/sections/room-id-page/review-testimony-page";
import Policies from "@/sections/room-id-page/policies-page";
import { SimilarRooms } from "@/sections/room-id-page/similar-rooms";
import { useBookingStore } from "@/store/booking";
import { formatDate, formatDateOnly, parseCalendarDate } from "@/utils/format-date";
import { getIconByWord } from "@/utils/get-icon-by-word";
import toast from "react-hot-toast";
import CustomCalendar from "@/components/calender";
import { GridGalleryViewer, GridGalleryViewerSkeleton } from "@/components/grid-gallery-viewer";
import { calculateNights } from "@/utils/calculate-night-stay";
import { useAuthStore } from "@/store/auth";
import { IGetRoomTypeByIdResponse } from "@/api/hooks/types";
import AlertBanner from "@/components/alert-banner/page";
import { getCurrentFullPath, saveRedirectPath } from "@/utils/redirects";
import SEO from "@/components/seo/seo";
import { seo } from "@/components/seo/seo-variables";

const sections = [
  { label: "Overview", id: "overview" },
  { label: "Amenities", id: "amenities" },
  { label: "Reviews", id: "reviews" },
  { label: "Policies", id: "policies" },
];

export type LSBookingFilterType = {
  guests: number | string;
  checkInDate: string | Date | null;
  checkOutDate: string | Date | null;
};

export default function RoomsId() {
  const queryParams = new URLSearchParams(window.location.search);
  const slug = queryParams.get("slug");
  const { auth } = useAuthStore();
  const { id } = useParams();
  const { data, isLoading } = useGetRoomsTypesById(id as string);
  const { bookingFilters, setBookingFilters, setMealPrice } = useBookingStore();
  const navigate = useNavigate();
  const room = data?.data;
  const isFullyBooked = room?.bookingAvailability === "fully-booked";

  const [alertMessage, setAlertMessage] = useState("");
  const [alertTitle, setAlertTitle] = useState("");
  const [checkInDate, setCheckInDate] = useState<Date | null>(null);
  const [checkOutDate, setCheckOutDate] = useState<Date | null>(null);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [guests, setGuests] = useState("1");
  const [roomImages, setRoomImages] = useState([""]);

  useEffect(() => {
    if (bookingFilters) {
      setCheckInDate(parseCalendarDate(bookingFilters.checkInDate));
      setCheckOutDate(parseCalendarDate(bookingFilters.checkOutDate));
      setGuests(
        bookingFilters.guests && Number(bookingFilters.guests) > 0
          ? String(bookingFilters.guests)
          : "1",
      );
    }
  }, [bookingFilters]);

  const nights = checkInDate && checkOutDate ? calculateNights(checkInDate, checkOutDate) : null;

  useEffect(() => {
    if (room) {
      const newImagesUrl: string[] = [];
      if (room?.images) room?.images.forEach((img) => newImagesUrl.push(img.url));
      if (room?.videos) room?.videos.forEach((vid) => newImagesUrl.push(vid.url));
      setRoomImages(newImagesUrl);
    }
  }, [data, room]);

  const handleReserveClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isFullyBooked) {
      e.preventDefault();
      toast.error("This room type is currently fully booked. Please explore our other available rooms.");
      return;
    }

    if (!auth?.token) {
      e.preventDefault();

      // ✅ SAVE WHERE USER WAS TRYING TO GO
      saveRedirectPath(getCurrentFullPath());

      toast.error("Please log in to make a reservation");
      setAlertTitle("Uh Oh! You're not logged in. Continue your booking");
      setAlertMessage(
        "Choose how you’d like to proceed: Sign in for a faster, fully tracked experience, or continue without an account by requesting a manual reservation.",
      );

      return;
    }

    if (!checkInDate || !checkOutDate) {
      e.preventDefault();
      toast.error("Please select check-in and check-out dates");
      navigate("/all-rooms");
      return;
    }

    if (room) {
      localStorage.setItem("price", room.basePrice?.toString() || "0");
      setMealPrice({
        allInclusivePrice: room.allInclusivePrice || 0,
        breakfastPrice: room.breakfastPrice || 0,
        dinnerPrice: room.dinnerPrice || 0,
      });
      setBookingFilters({
        checkInDate: formatDateOnly(checkInDate),
        checkOutDate: formatDateOnly(checkOutDate),
        guests: guests && Number(guests) > 0 ? guests : "1",
      });
    }
  };

  const closeAlert = () => {
    setAlertMessage("");
    setAlertTitle("");
  };

  return (
    <>
      <SEO
        {...seo.auth}
        title={`${room?.name || slug} - Luxury Hotel Rooms in Port Harcourt | Charleson Luxury Hotel`}
        description={
          room?.description
            ? `${room.description} Book comfortable and elegant rooms at Charleson Luxury Hotel with premium hospitality in Port Harcourt.`
            : "Book comfortable and elegant rooms at Charleson Luxury Hotel with premium hospitality in Port Harcourt."
        }
      />

      <section className="overflow-hidden">
        {/* NavBar */}
        <nav className="sticky top-0 z-20 w-full bg-white shadow-md">
          <div className="container mx-auto">
            <Navbar />
          </div>
        </nav>

        <div className="container mx-auto px-4 pt-3 md:px-1 lg:px-1">
          {/* Header text */}
          <div>
            <div className="flex justify-between gap-10 pt-9 md:gap-0">
              {isLoading ? (
                <div className="h-9 w-64 animate-pulse rounded bg-gray-200" />
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold text-dark md:text-3xl">{room?.name}</h1>
                  {isFullyBooked && (
                    <span className="rounded-full bg-rose-600 px-3.5 py-1 text-xs font-semibold uppercase tracking-wide text-white shadow-sm">
                      Fully Booked
                    </span>
                  )}
                </div>
              )}
              <div className="flex gap-6">
                <button>
                  <Icon
                    icon="solar:heart-angle-broken"
                    width="27"
                    height="27"
                    className="text-dark"
                  />
                </button>
                <button
                  onClick={async () => {
                    if (navigator.share) {
                      navigator.share({
                        title:
                          room?.name +
                          " - Luxury Hotel Rooms in Port Harcourt | Charleson Luxury Hotel",
                        text: `Look at this room I found! | ${room?.description}`,
                        url: window.location.href,
                      });
                    } else {
                      await navigator.clipboard.writeText(window.location.href);
                      alert("Link copied to clipboard!");
                    }
                  }}
                >
                  <Icon
                    icon="material-symbols-light:share-outline"
                    width="27"
                    height="27"
                    className="text-dark"
                  />
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="mt-2 h-4 w-32 animate-pulse rounded bg-gray-200" />
            ) : (
              <p className="font-bold text-dark">{room?.hotelId?.city || "Port Harcourt"}</p>
            )}
          </div>

          {/* Buttons */}
          <div className="mb-6 flex gap-8 overflow-x-auto whitespace-nowrap border-b border-text/25">
            {sections.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  document.getElementById(item.id)?.scrollIntoView({
                    behavior: "smooth",
                  });
                }}
                className="border-b-2 border-transparent pb-3 pt-8 font-bold text-text/50 transition-all duration-300 hover:border-primary hover:text-primary"
              >
                {item.label}
              </button>
            ))}
          </div>
          {/* Image gallery */}

          {isLoading ? <GridGalleryViewerSkeleton /> : <GridGalleryViewer images={roomImages} />}

          {/* Description & details */}
          <div className="pt-10">
            <div className="flex flex-col items-start justify-between gap-10 lg:flex-row">
              {/* Description */}
              <div className="max-w-2xl space-y-4">
                <h1 className="text-2xl font-bold text-dark md:text-3xl">Description</h1>

                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                  <span>
                    {room?.maxGuests} {room?.maxGuests === 1 ? "guest" : "guests"}
                  </span>
                  {room?.tags && room.tags.length > 0 && " • "}
                  {room?.tags?.map((tag: string, idx: number) => (
                    <span key={tag}>
                      {tag}
                      {idx < room.tags.length - 1 ? " • " : ""}
                    </span>
                  ))}
                </div>

                {isLoading ? (
                  <div className="animate-pulse space-y-2">
                    <div className="h-4 w-full rounded bg-gray-200" />
                    <div className="h-4 w-5/6 rounded bg-gray-200" />
                    <div className="h-4 w-3/4 rounded bg-gray-200" />
                  </div>
                ) : (
                  <p className="leading-relaxed text-gray-700">{room?.description}</p>
                )}
                {/* amenities */}
                <div id="amenities" className="mt-10">
                  <h1 className="mb-3 text-2xl font-bold text-dark md:text-3xl">Amenities</h1>

                  <div className="grid grid-cols-2 gap-x-16 gap-y-5 sm:grid-cols-2">
                    {room?.amenities.map((amenity: string, index: number) => (
                      <div key={index} className="flex items-center gap-4 py-1">
                        <Icon
                          icon={getIconByWord(amenity)}
                          width={26}
                          height={26}
                          className="text-primary"
                        />
                        <span className="text-base font-medium text-gray-700">{amenity}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Booking Card */}
              <div className="w-full lg:max-w-sm">
                <div className="flex w-full flex-col space-y-4 rounded-2xl border border-gray-200 p-6 shadow-md">
                  {/* Check In - Out */}
                  <div className="relative border-b pb-4">
                    <button
                      type="button"
                      onClick={() => setIsCalendarOpen(!isCalendarOpen)}
                      className="flex w-full cursor-pointer items-center justify-between rounded-lg p-1.5 text-left transition hover:bg-gray-50"
                      title="Click to change booking dates"
                    >
                      {/* Check In */}
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="solar:calendar-linear"
                          width={20}
                          height={20}
                          className="text-primary"
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold text-xs text-dark/70">Check in</span>
                          <span className="text-xs font-medium text-dark">
                            {checkInDate ? formatDate(checkInDate).commaDateFormat : "Select date"}
                          </span>
                        </div>
                      </div>

                      <div className="h-8 border-l border-gray-200" />

                      {/* Check Out */}
                      <div className="flex items-center gap-2">
                        <Icon
                          icon="solar:calendar-linear"
                          width={20}
                          height={20}
                          className="text-primary"
                        />
                        <div className="flex flex-col">
                          <span className="font-semibold text-xs text-dark/70">Check out</span>
                          <span className="text-xs font-medium text-dark">
                            {checkOutDate ? formatDate(checkOutDate).commaDateFormat : "Select date"}
                          </span>
                        </div>
                      </div>
                    </button>

                    {isCalendarOpen && (
                      <div className="absolute right-0 top-full z-50 mt-2 w-full max-w-sm rounded-xl border border-primary/25 bg-white shadow-2xl">
                        <CustomCalendar
                          minDate={new Date()}
                          startValue={checkInDate}
                          endValue={checkOutDate}
                          onChange={(e) => {
                            if (e.length === 2) {
                              setCheckInDate(e[0]);
                              setCheckOutDate(e[1]);
                              setBookingFilters({
                                checkInDate: formatDateOnly(e[0]),
                                checkOutDate: formatDateOnly(e[1]),
                                guests,
                              });
                              setIsCalendarOpen(false);
                            } else if (e.length === 0) {
                              setCheckInDate(null);
                              setCheckOutDate(null);
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                  {/* Guests */}
                  <div className="border-b pb-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="font-semibold text-gray-700">Guests</h2>
                        <p className="text-xs text-gray-500">
                          Capacity: {room?.maxGuests || 2} {(room?.maxGuests || 2) === 1 ? "guest" : "guests"}
                        </p>
                      </div>
                      <select
                        value={guests}
                        onChange={(e) => {
                          const val = e.target.value;
                          setGuests(val);
                          setBookingFilters({
                            checkInDate: checkInDate ? formatDateOnly(checkInDate) : bookingFilters?.checkInDate ?? null,
                            checkOutDate: checkOutDate ? formatDateOnly(checkOutDate) : bookingFilters?.checkOutDate ?? null,
                            guests: val,
                          });
                        }}
                        className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 shadow-sm hover:border-primary focus:border-primary focus:outline-none"
                      >
                        {Array.from(
                          { length: Math.max(1, room?.maxGuests || 4) },
                          (_, i) => i + 1,
                        ).map((num) => (
                          <option key={num} value={String(num)}>
                            {num} {num === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  {/* Details */}
                  <div className="space-y-1 border-b pb-3">
                    <h2 className="font-semibold text-gray-700">Details</h2>
                    <p className="text-sm text-gray-600">
                      Capacity: {room?.maxGuests} {room?.maxGuests === 1 ? "person" : "persons"}
                    </p>
                    <p className="text-sm font-semibold text-gray-600">
                      Guests are liable for damages to hotel property.
                    </p>

                    <p className="text-sm font-semibold text-gray-600">
                      Additional charges apply for extra guests.
                    </p>
                  </div>
                  {/* Total */}
                  <div className="flex justify-between text-lg font-semibold">
                    <span>
                      Total Price{nights ? ` (${nights} ${nights === 1 ? "night" : "nights"})` : ""}:
                    </span>
                    <span className="text-primary">
                      ₦{" "}
                      {(room?.basePrice && nights
                        ? room.basePrice * nights
                        : (room?.basePrice ?? 0)
                      ).toLocaleString()}
                    </span>
                  </div>
                  {/* Button */}
                  {room && isFullyBooked ? (
                    <div className="space-y-3 pt-1">
                      <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                        <div className="mb-1 flex items-center gap-1.5 font-semibold">
                          <Icon icon="fluent:warning-20-filled" className="h-4 w-4 shrink-0" />
                          <span>Fully Booked</span>
                        </div>
                        <p className="text-xs leading-relaxed">
                          This room type is currently fully booked. Please explore our other available
                          rooms.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled
                        className="w-full cursor-not-allowed rounded-2xl bg-gray-300 px-5 py-3 font-semibold text-gray-600"
                      >
                        Fully Booked
                      </button>
                      <Link
                        to="/all-rooms"
                        className="block w-full rounded-2xl border border-primary px-5 py-2.5 text-center text-sm font-semibold text-primary transition hover:bg-primary/5"
                      >
                        Explore Other Available Rooms
                      </Link>
                    </div>
                  ) : (
                    room && (
                      <Link
                        to={`/payment/${slug}/?type=booking&id=${room._id}`}
                        onClick={handleReserveClick}
                      >
                        <button className="mt-2 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90">
                          Reserve
                        </button>
                      </Link>
                    )
                  )}
                </div>
              </div>
            </div>
            {/* MODAL */}
          </div>
          {/* Calender */}
          {/* <div className="pt-10">
          <h1 className="text-2xl font-bold text-dark md:text-3xl">Calender</h1>
          <div className="pt-5">
            <div id="calender" className="">
              <CustomCalendar />
            </div>
          </div>
        </div> */}
          {/* review and testimony */}
          <section id="reviews">
            <ReviewAndTestimony data={data as IGetRoomTypeByIdResponse} />
          </section>
          <section id="policies">
            <Policies />
          </section>

          <SimilarRooms />
          <Footer />
        </div>
      </section>

      {alertTitle && (
        <AlertBanner
          closeModal={closeAlert}
          description={alertMessage}
          title={alertTitle}
          icon={
            <Icon
              icon="mdi:user-badge-alert-outline"
              width={40}
              height={40}
              className="text-red-600"
            />
          }
          buttonText="Sign in & Continue"
          buttonFunction={() => {
            navigate(`/login?redirect=${encodeURIComponent(getCurrentFullPath())}`);
          }}
          button2Text="Request Manual Booking"
          button2Function={() => {
            navigate(`/contact?type=manual-booking&roomId=${room?._id}`);
          }}
        />
      )}
    </>
  );
}
