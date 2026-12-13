// import { useState } from "react";
import { Icon } from "@iconify/react";
import { useState, useEffect, useMemo } from "react";
import PhoneInput from "react-phone-input-2";
import { useAuthStore } from "@/store/auth";
import Footer from "@/layout/footer";
import Input from "@/components/input";
import { useCreateBooking } from "@/api/hooks/useBooking";
import { formatDate, formatDateOnly, parseCalendarDate } from "@/utils/format-date";
import { Link, useSearchParams } from "react-router";
import { LoadingPopUp } from "@/layout/loading";
import { useBookingStore } from "@/store/booking";
import { useNavigate } from "react-router";
import { useGetRoomsTypesById } from "@/api/hooks/useRoom";
import { useGetAllReviews } from "@/api/hooks/useReviews";
import toast from "react-hot-toast";
import { calculateNights } from "@/utils/calculate-night-stay";
import { CreateBookingPayload } from "@/api/services/types";
import { getRatingPerformance } from "@/utils/rating";

export interface StepOneProps {
  changeActiveStep: (stepValue: number) => void;
}

interface GuestState {
  firstName: { value: string };
  lastName: { value: string };
  email: { value: string };
  phone: { value: string };
}

interface GuestInfoProps {
  primaryGuest?: {
    fullName?: string;
    email?: string;
    phone?: string;
  } | null;
  guests: GuestState[];
  setGuests: React.Dispatch<React.SetStateAction<GuestState[]>>;
  specialRequest: { value: string };
  setSpecialRequest: React.Dispatch<React.SetStateAction<{ value: string }>>;
}

export default function StepOne({ changeActiveStep }: StepOneProps) {
  const queryParams = new URLSearchParams(window.location.search);
  const id = queryParams.get("id");
  const { data } = useGetRoomsTypesById(id as string);
  const room = data?.data;
  const { data: reviewsData } = useGetAllReviews({
    roomTypeId: id as string,
    page: 1,
    limit: 10,
  });
  const navigate = useNavigate();

  const reviewList = reviewsData?.reviews || [];
  const backendCount = Number(room?.rating?.totalReviews) || 0;
  const totalReviews =
    reviewList.length > 0
      ? (reviewsData?.pagination?.totalDbRecord ?? reviewList.length)
      : backendCount;

  const backendAvg = Number(room?.rating?.average);
  const calculatedAvg =
    reviewList.length > 0
      ? reviewList.reduce((acc, r) => acc + (Number(r.rating) || 0), 0) / reviewList.length
      : 0;

  const avgRating =
    !isNaN(backendAvg) && backendAvg > 0
      ? backendAvg
      : !isNaN(calculatedAvg) && calculatedAvg > 0
        ? calculatedAvg
        : 0;

  const performance = getRatingPerformance(avgRating, totalReviews);

  // =============================
  // 📌 GET DATA FROM URL
  // =============================

  // Get search params from the URL (?id=123)
  const [searchParams] = useSearchParams();
  const roomTypeId = searchParams.get("id");

  // Mutation for creating booking
  const { mutate, isPending } = useCreateBooking();

  // Function to update booking response and persisted meal plan in store
  const {
    bookingFilters,
    setBookingResponse,
    mealPrice,
    setBookingFilters,
    selectedMealPlan,
    setSelectedMealPlan,
  } = useBookingStore();

  const { checkInDate, checkOutDate, guests: GuestNum } = bookingFilters ?? {};
  const mealPlan: MealPlan = useMemo(
    () => ({
      breakfast: Boolean(!selectedMealPlan?.allInclusive && selectedMealPlan?.breakfast),
      dinner: Boolean(!selectedMealPlan?.allInclusive && selectedMealPlan?.dinner),
      allInclusive: Boolean(selectedMealPlan?.allInclusive),
    }),
    [selectedMealPlan],
  );
  const setMealPlan = setSelectedMealPlan;

  // Get logged-in user
  const { auth } = useAuthStore();

  // =============================
  // 📌 LOCAL STORAGE DATA
  // =============================

  // Get extra booking info stored in localStorage
  const price = JSON.parse(localStorage.getItem("price") || "null");

  // =============================
  // 📌 LOCAL STATE (Editable Fields)
  // =============================

  // Guest count input state (stored as string inside { value })
  const [guestCount, setGuestCount] = useState<{ value: string }>({
    value:
      GuestNum !== undefined && GuestNum !== null && Number(GuestNum) > 0
        ? String(GuestNum)
        : "1",
  });

  // Toggle for editing guest count and dates
  const [isEditingGuest, setIsEditingGuest] = useState(false);
  const [isEditingDates, setIsEditingDates] = useState(false);
  const [localCheckIn, setLocalCheckIn] = useState(formatDateOnly(checkInDate) ?? "");
  const [localCheckOut, setLocalCheckOut] = useState(formatDateOnly(checkOutDate) ?? "");

  useEffect(() => {
    const nextIn = formatDateOnly(checkInDate);
    if (nextIn) setLocalCheckIn(nextIn);
    const nextOut = formatDateOnly(checkOutDate);
    if (nextOut) setLocalCheckOut(nextOut);
  }, [checkInDate, checkOutDate]);

  // Additional guests details array (account holder is primary guest by default)
  const [guests, setGuests] = useState<GuestState[]>([]);

  // Special request state
  const [specialRequest, setSpecialRequest] = useState({
    value: "",
  });

  // =============================
  // 📌 SYNC STORE DATE → LOCAL STATE
  // =============================

  useEffect(() => {
    // When bookingFilters changes,
    // update local editable guest count safely
    if (bookingFilters?.guests !== undefined && bookingFilters?.guests !== null) {
      const g = String(bookingFilters.guests);
      setGuestCount({ value: Number(g) > 0 ? g : "1" });
    }
  }, [bookingFilters]);

  // CALCULATE NIGHTS TO UPDATE PRICE
  const checkIn = parseCalendarDate(checkInDate);
  const checkOut = parseCalendarDate(checkOutDate);
  const nights = checkIn && checkOut ? calculateNights(checkIn, checkOut) : null;

  const roomBasePrice = Number(room?.basePrice ?? price ?? 0);
  const breakfastPrice = Number(room?.breakfastPrice ?? mealPrice?.breakfastPrice ?? 0);
  const dinnerPrice = Number(room?.dinnerPrice ?? mealPrice?.dinnerPrice ?? 0);
  const allInclusivePrice = Number(room?.allInclusivePrice ?? mealPrice?.allInclusivePrice ?? 0);

  const selectedMealPrice: number = mealPlan.allInclusive
    ? allInclusivePrice
    : mealPlan.breakfast && mealPlan.dinner
      ? breakfastPrice + dinnerPrice
      : mealPlan.breakfast
        ? breakfastPrice
        : mealPlan.dinner
          ? dinnerPrice
          : 0;

  const effectiveNights = Number(nights) || 0;
  const isAuthenticatedBooking = Boolean(auth?.user?._id);
  const effectiveGuestCount = isAuthenticatedBooking
    ? 1 + guests.length
    : Math.max(Number(guestCount.value) || 1, 1);
  const roomTotal = roomBasePrice * effectiveNights;
  const mealsTotal = selectedMealPrice * effectiveGuestCount * effectiveNights;
  const totalAmount = roomTotal + mealsTotal;
  // =============================
  // 📌 VALIDATE ADDITIONAL GUEST INFORMATION
  // =============================
  const validateGuestInfo = (): boolean => {
    // Account holder is primary guest by default; additional guests are optional.
    if (guests.length === 0) {
      return true;
    }

    // Validate only additional guests that were explicitly added.
    for (let i = 0; i < guests.length; i++) {
      const guest = guests[i];

      if (!guest.firstName.value.trim()) {
        return false;
      }

      if (!guest.lastName.value.trim()) {
        return false;
      }
    }

    return true;
  };

  const isFullyBooked = room?.bookingAvailability === "fully-booked";
  const guestNum = effectiveGuestCount;
  const isReserveDisabled = isPending || isFullyBooked || !validateGuestInfo();

  // =============================
  // 📌 CREATE BOOKING FUNCTION
  // =============================
  const createBooking = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); // Always prevent default first

    if (isFullyBooked) {
      toast.error(
        "This room type is currently fully booked. Please explore our other available rooms.",
      );
      return;
    }

    //  Validate dates
    if (!checkInDate || !checkOutDate) {
      toast.error("Please select a check-in and check-out date.");
      navigate("/");
      return;
    }

    //  Validate guest information
    // if (!validateGuestInfo()) {
    //   return;
    // }

    //  Convert guest count (1 + additionalGuests for account-based bookings)
    const guestCountInt = effectiveGuestCount;

    //  Format additional guests for backend
    const payloadGuests = guests.map((g) => ({
      firstName: g.firstName.value.trim(),
      lastName: g.lastName.value.trim(),
      email: g.email.value.trim(),
      phoneNumber: g.phone.value.trim(),
    }));
    const formattedCheckInDate = formatDateOnly(checkInDate) ?? "";
    const formattedCheckOutDate = formatDateOnly(checkOutDate) ?? "";

    if (!formattedCheckInDate || !formattedCheckOutDate) {
      toast.error("Please select valid check-in and check-out dates.");
      return;
    }

    //  Prepare booking payload
    const bookingParams: CreateBookingPayload = {
      userId: auth?.user?._id,
      roomTypeId: roomTypeId,
      checkInDate: formattedCheckInDate,
      checkOutDate: formattedCheckOutDate,
      numberOfGuests: guestCountInt,
      bookingType: "automatic",
      notes: specialRequest.value || "",
      breakfast: mealPlan.breakfast || false,
      dinner: mealPlan.dinner || false,
      ...(mealPlan.allInclusive ? { allInclusive: true } : {}),
    };

    //  Attach additional guests
    bookingParams.guests = payloadGuests;

    // Call API
    mutate(
      { params: bookingParams },
      {
        onSuccess: (data) => {
          setBookingResponse(data);
          changeActiveStep(2);
        },
        onError: (error) => {
          console.error("Booking creation failed:", error);
        },
      },
    );
  };

  return (
    <>
      <div className="pt-10 md:px-12">
        {isPending && <LoadingPopUp />}

        <div className="wrapper mx-auto px-4 md:px-1 lg:px-1">
          <div className="flex flex-col items-start justify-between gap-x-24 gap-y-12 lg:flex-row">
            {/* Description */}
            <div className="w-full space-y-3">
              <h1 className="text-xl font-bold text-dark md:text-2xl">Booking details</h1>
              <h2 className="text-base font-semibold text-dark md:text-base">Your Stay</h2>
              {/* date and edit */}
              <div className="">
                <div className="flex w-full items-center justify-between">
                  <div>
                    <h1 className="font-medium">Dates</h1>

                    {isEditingDates ? (
                      <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                        <div>
                          <label className="text-xs text-gray-500">Check-in</label>
                          <input
                            type="date"
                            value={localCheckIn}
                            onChange={(e) => setLocalCheckIn(e.target.value)}
                            className="block rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-primary focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-xs text-gray-500">Check-out</label>
                          <input
                            type="date"
                            value={localCheckOut}
                            min={localCheckIn}
                            onChange={(e) => setLocalCheckOut(e.target.value)}
                            className="block rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-primary focus:outline-none"
                          />
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600">
                        {checkIn ? formatDate(checkIn).commaDateFormat : "Select Check-in"}
                        {checkOut ? ` – ${formatDate(checkOut).commaDateFormat}` : ""}
                        {nights ? ` (${nights} ${nights === 1 ? "night" : "nights"})` : ""}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (isEditingDates) {
                        if (localCheckIn && localCheckOut) {
                          if (localCheckIn >= localCheckOut) {
                            toast.error("Check-out date must be after check-in date.");
                            return;
                          }
                          setBookingFilters({
                            checkInDate: formatDateOnly(localCheckIn),
                            checkOutDate: formatDateOnly(localCheckOut),
                            guests: guestCount.value,
                          });
                        }
                      }
                      setIsEditingDates((prev) => !prev);
                    }}
                    className="font-semibold text-primary hover:underline"
                  >
                    {isEditingDates ? "Done" : "Edit"}
                  </button>
                </div>

                <div className="flex w-full items-center justify-between pt-3">
                  <div>
                    <h1 className="font-medium">Guests</h1>

                    {!isAuthenticatedBooking && isEditingGuest ? (
                      <Input
                        type="number"
                        name="guests"
                        state={guestCount}
                        setState={setGuestCount}
                        className="mt-1 w-20 rounded-md border border-gray-300 px-2 py-1 text-sm focus:border-primary focus:outline-none"
                      />
                    ) : (
                      <p className="text-sm text-gray-600">
                        {effectiveGuestCount}{" "}
                        {effectiveGuestCount === 1 ? "guest" : "guests"}
                      </p>
                    )}
                  </div>

                  {!isAuthenticatedBooking && (
                    <button
                      type="button"
                      onClick={() => {
                        if (isEditingGuest) {
                          const parsedGuests = Number(guestCount.value);
                          if (!Number.isInteger(parsedGuests) || parsedGuests < 1) {
                            toast.error("Please enter at least 1 guest.");
                            return;
                          }
                          setBookingFilters({
                            checkInDate: bookingFilters?.checkInDate ?? null,
                            checkOutDate: bookingFilters?.checkOutDate ?? null,
                            guests: String(parsedGuests),
                          });
                        }
                        setIsEditingGuest((prev) => !prev);
                      }}
                      className="font-semibold text-primary hover:underline"
                    >
                      {isEditingGuest ? "Done" : "Edit"}
                    </button>
                  )}
                </div>
              </div>
              {/* border */}
              <div className="border-b pb-4"></div>

              <MealPlanSelector
                mealPlan={mealPlan}
                setMealPlan={setMealPlan}
                selectedMealPrice={selectedMealPrice}
                breakfastPrice={breakfastPrice}
                dinnerPrice={dinnerPrice}
                allInclusivePrice={allInclusivePrice}
              />

              {/* border */}
              <div className="border-b pb-4"></div>
              {/* guest info */}
              {guestNum > 0 && (
                <GuestInfo
                  primaryGuest={auth?.user}
                  guests={guests}
                  setGuests={setGuests}
                  specialRequest={specialRequest}
                  setSpecialRequest={setSpecialRequest}
                />
              )}
              {/* border */}
              <div className="border-b pb-4" />
              <div className="pb-5">
                <h1 className="text-base font-semibold text-dark md:text-lg">
                  Cancellation policy
                </h1>
                <p className="pb-2 text-sm">
                  Free cancellation up to 24 hours before check-in. Late cancellations and no-shows
                  are non-refundable. For help,{" "}
                  <span
                    onClick={() => window.Tawk_API?.maximize()}
                    className="cursor-pointer font-semibold text-primary"
                  >
                    {" "}
                    Contact Support{" "}
                  </span>{" "}
                  or Visit our{" "}
                  <Link to="/term-of-use" className="font-semibold text-primary">
                    {" "}
                    Term of Use{" "}
                  </Link>{" "}
                  to learn more
                </p>
              </div>
              {/* <div className="flex justify-end md:pb-16">
              <button
                onClick={createBooking}
                className="w-fit rounded-2xl bg-primary px-8 py-4 font-semibold text-white transition hover:bg-primary/90"
                disabled={!validateGuestInfo() || isPending}
              >
                Next Step
              </button>
            </div> */}
            </div>

            {/* Booking Card */}
            <div className="mb-16 flex w-full flex-col space-y-4 rounded-2xl border border-gray-200 p-4 shadow-md md:mb-0 md:max-w-sm md:p-6">
              <div className="flex w-full flex-col justify-between gap-1 gap-y-4 border-b pb-4 md:flex-row md:items-center">
                {/* image */}
                <div className="w-full overflow-hidden rounded shadow-md md:w-fit md:rounded-xl">
                  <img
                    src={room?.images && room.images[0] && room?.images[0].url}
                    alt="Room"
                    className="h-32 w-full object-cover transition-transform duration-300 hover:scale-105 md:h-24 md:w-36 md:object-contain"
                  />
                </div>
                {/* info */}
                <div className="flex flex-col items-start gap-3">
                  <div className="flex w-fit justify-between gap-3 md:items-center">
                    {/* room name */}
                    <h1 className="text-sm font-semibold">{room?.name}</h1>
                    {/* Stars */}
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Icon key={i} icon="twemoji:star" width="10" height="10" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs">Port Harcourt, Nigeria</p>
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`flex items-center rounded-b-lg rounded-r-lg p-1.5 text-xs font-semibold leading-tight ${performance.bg} ${performance.color}`}
                    >
                      {totalReviews > 0 ? avgRating.toFixed(1) : "0.0"}
                    </div>
                    <div className="flex flex-row gap-2 text-right">
                      <span className={`text-xs font-semibold ${performance.color}`}>
                        {performance.text}
                      </span>
                      <span className="text-xs text-grey">
                        {totalReviews} {totalReviews === 1 ? "Review" : "Reviews"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              {/* Check In - Out */}
              <div className="flex justify-between border-b pb-4">
                {/* Check In */}
                <div className="flex items-center gap-2">
                  <Icon
                    icon="solar:calendar-linear"
                    width={20}
                    height={20}
                    className="text-primary"
                  />
                  <div className="flex flex-col">
                    <span className="font-semibold">Check in</span>
                    <span className="text-xs text-gray-500">
                      {formatDate(checkInDate ?? "").commaDateFormat}
                    </span>
                  </div>
                </div>

                {/* Check Out */}
                <div className="flex items-center gap-2">
                  <Icon
                    icon="solar:calendar-linear"
                    width={20}
                    height={20}
                    className="text-primary"
                  />
                  <div className="flex flex-col">
                    <span className="font-semibold">Check out</span>
                    <span className="text-xs text-gray-500">
                      {formatDate(checkOutDate ?? "").commaDateFormat}
                    </span>
                  </div>
                </div>
              </div>

              {/* Guests */}
              <div className="border-b pb-3">
                <h2 className="font-semibold text-gray-700">Guests</h2>
                <p className="text-sm text-gray-600">
                  {effectiveGuestCount} {effectiveGuestCount === 1 ? "guest" : "guests"}
                </p>
              </div>

              {/* Details */}
              <div className="space-y-1 border-b pb-3">
                <h2 className="font-semibold text-gray-700">Details</h2>
                <p className="text-sm text-gray-600">Capacity: {room?.maxGuests} persons</p>
                <p className="text-sm font-semibold text-gray-600">
                  Guests are liable for damages to hotel property.
                </p>

                <p className="text-sm font-semibold text-gray-600">
                  Additional charges apply for extra guests.
                </p>

                <p className="text-sm font-semibold text-gray-600">
                  Meal Selected: ₦{selectedMealPrice.toLocaleString()}/guest/day
                </p>
                {mealsTotal > 0 && (
                  <p className="text-sm text-gray-600">
                    Meals Total ({effectiveGuestCount}{" "}
                    {effectiveGuestCount === 1 ? "guest" : "guests"} × {effectiveNights}{" "}
                    {effectiveNights === 1 ? "night" : "nights"}): ₦{mealsTotal.toLocaleString()}
                  </p>
                )}
              </div>

              {/* Total */}
              <div className="flex justify-between text-lg font-semibold">
                <span>Total Price:</span>
                <span className="text-primary">₦ {totalAmount.toLocaleString()}</span>
              </div>

              {/* Button */}
              {isFullyBooked ? (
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
                  <button
                    type="button"
                    onClick={() => navigate("/all-rooms")}
                    className="w-full rounded-2xl border border-primary px-5 py-2.5 text-center text-sm font-semibold text-primary transition hover:bg-primary/5"
                  >
                    Explore Other Available Rooms
                  </button>
                </div>
              ) : (
                <button
                  onClick={createBooking}
                  className="disabled:bg-primaty/40 mt-2 w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:hover:bg-opacity-90"
                  disabled={isReserveDisabled}
                >
                  Reserve
                </button>
              )}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
}

export function GuestInfo({
  primaryGuest,
  guests,
  setGuests,
  specialRequest,
  setSpecialRequest,
}: GuestInfoProps) {
  const addGuest = () => {
    setGuests((prev) => [
      ...prev,
      {
        firstName: { value: "" },
        lastName: { value: "" },
        email: { value: "" },
        phone: { value: "" },
      },
    ]);
  };

  const removeGuest = (index: number) => {
    setGuests((prev) => prev.filter((_, i) => i !== index));
  };

  const updateGuestField = (
    index: number,
    field: "firstName" | "lastName" | "email" | "phone",
    value: string, // plain string instead of { value: string }
  ) => {
    setGuests((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: { value }, // wrap it here
      };
      return updated;
    });
  };

  return (
    <div className="mt-10">
      <h1 className="text-xl font-bold text-dark md:text-2xl">Guest Info</h1>
      <h2 className="text-base text-gray-600 md:text-base">
        Guest names must match the valid government ID presented at check-in
      </h2>

      {primaryGuest && (
        <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Primary Guest (Account Holder)
              </p>
              <p className="mt-1 font-semibold text-dark">
                {primaryGuest.fullName || "Account Holder"}
              </p>
              <p className="text-sm text-gray-600">{primaryGuest.email || ""}</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Automatically Included
            </span>
          </div>
        </div>
      )}

      <div className="flex w-full items-center justify-end pt-4">
        <button
          type="button"
          className="flex items-center gap-2 text-primary"
          onClick={addGuest}
        >
          <Icon icon="gg:add" fontSize={19} />
          <p>Add Additional Guest (Optional)</p>
        </button>
      </div>

      {/* PROFILE FORM SECTION  */}
      <div className="">
        {/* additional guests */}
        {guests.map((guest, index) => (
          <div key={index} className="mb-3">
            {/* Guest Number */}
            <div className="mb-2">
              <h1 className="font-medium text-dark">Additional Guest {index + 1}</h1>
            </div>

            <form className="flex flex-col rounded-2xl bg-light py-4">
              <div className="grid grid-cols-1 gap-4 gap-x-8 md:grid-cols-2">
                {/* First Name */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-dark/70">First Name</label>
                  <Input
                    type="text"
                    name="firstName"
                    state={guest.firstName}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    setState={(val: any) =>
                      updateGuestField(
                        index,
                        "firstName",
                        typeof val === "function" ? val(guest.firstName).value : val.value,
                      )
                    }
                    icon={<Icon icon="mingcute:user-2-line" fontSize={22} />}
                    placeholder="e.g John"
                    required
                  />
                </div>

                {/* Last Name */}
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-dark/70">Last Name</label>
                  <Input
                    type="text"
                    name="lastName"
                    state={guest.lastName}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    setState={(val: any) =>
                      updateGuestField(
                        index,
                        "lastName",
                        typeof val === "function" ? val(guest.lastName).value : val.value,
                      )
                    }
                    icon={<Icon icon="mingcute:user-2-line" fontSize={22} />}
                    placeholder="e.g Doe"
                    required
                  />
                </div>

                {/* Optional Email & Phone for additional guest */}
                <>
                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-dark/70">Email (optional)</label>
                    <Input
                      type="email"
                      name="email"
                      state={guest.email}
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      setState={(val: any) =>
                        updateGuestField(
                          index,
                          "email",
                          typeof val === "function" ? val(guest.email).value : val.value,
                        )
                      }
                      icon={<Icon icon="majesticons:mail-line" fontSize={22} />}
                      placeholder="Enter email"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-semibold text-dark/70">Phone Number (optional)</label>
                    <PhoneInput
                      country="ng"
                      value={guest.phone.value}
                      onChange={(phone) => updateGuestField(index, "phone", phone)}
                      inputClass="!w-full !bg-transparent !h-[2.65rem]"
                      buttonClass="!bg-transparent !shadow-none !rounded-l-md !rounded-r-none"
                      containerClass="!rounded-lg border-[1px] !bg-transparent"
                    />
                  </div>
                </>

                {/* Remove Additional Guest */}
                <button
                  type="button"
                  onClick={() => removeGuest(index)}
                  className="mt-2 flex items-center gap-2 text-primary"
                >
                  <Icon icon="gg:remove" fontSize={23} />
                  Remove Guest
                </button>
              </div>

              <div className="border-b border-text/25 py-4"></div>
            </form>
          </div>
        ))}

        {/* special request */}
        <div className="mb-4 mt-5">
          <h1 className="text-xl font-bold text-dark md:text-2xl">
            Special Request <span className="font-body text-sm text-text/50">(optional)</span>
          </h1>
          <p className="pb-4 text-text/50">
            The property will do its best, but cannot guarantee to fulfil all requests
          </p>
          <div className="flex flex-col gap-1 text-left">
            <Input
              name="specialRequest"
              type="text-area"
              state={specialRequest}
              setState={setSpecialRequest}
              placeholder="Let the property know if there's anything they can assist you with..."
            />
          </div>
        </div>
      </div>
    </div>
  );
}

type MealPlan = {
  breakfast: boolean;
  dinner: boolean;
  allInclusive: boolean;
};

export function MealPlanSelector({
  mealPlan,
  setMealPlan,
  selectedMealPrice,
  breakfastPrice = 0,
  dinnerPrice = 0,
  allInclusivePrice = 0,
}: {
  mealPlan: MealPlan;
  selectedMealPrice: number | string | undefined;
  setMealPlan: React.Dispatch<React.SetStateAction<MealPlan>>;
  breakfastPrice?: number;
  dinnerPrice?: number;
  allInclusivePrice?: number;
}) {
  // If All Inclusive is selected, force breakfast/dinner off
  useEffect(() => {
    if (mealPlan.allInclusive) {
      setMealPlan((prev) => ({
        ...prev,
        breakfast: false,
        dinner: false,
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mealPlan.allInclusive]);

  const handleToggle = (key: keyof MealPlan) => {
    setMealPlan((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const summary = useMemo(() => {
    if (mealPlan.allInclusive) return "All Inclusive (All meals included)";
    if (mealPlan.breakfast && mealPlan.dinner) return "Half Board (Breakfast + Dinner)";
    if (mealPlan.breakfast) return "Breakfast only";
    if (mealPlan.dinner) return "Dinner only";
    return "No meal plan selected";
  }, [mealPlan]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-dark md:text-2xl">Meal Plan</h2>

      <div className="flex flex-col gap-3">
        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 transition hover:border-primary hover:bg-primary/5">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={mealPlan.breakfast}
              onChange={() => handleToggle("breakfast")}
              disabled={mealPlan.allInclusive}
              className="h-6 w-6 rounded border-gray-300 text-primary accent-primary outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span className={mealPlan.allInclusive ? "text-gray-400" : "font-medium"}>
              Breakfast
            </span>
          </div>
          <span className="text-sm font-semibold text-primary">
            {breakfastPrice > 0 ? `+₦${breakfastPrice.toLocaleString()} / day` : "Complimentary"}
          </span>
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 transition hover:border-primary hover:bg-primary/5">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={mealPlan.dinner}
              onChange={() => handleToggle("dinner")}
              disabled={mealPlan.allInclusive}
              className="h-6 w-6 rounded border-gray-300 text-primary accent-primary outline-none disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span className={mealPlan.allInclusive ? "text-gray-400" : "font-medium"}>Dinner</span>
          </div>
          <span className="text-sm font-semibold text-primary">
            {dinnerPrice > 0 ? `+₦${dinnerPrice.toLocaleString()} / day` : "Complimentary"}
          </span>
        </label>

        <label className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 transition hover:border-primary hover:bg-primary/5">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={mealPlan.allInclusive}
              onChange={() => handleToggle("allInclusive")}
              className="h-6 w-6 rounded border-gray-300 text-primary accent-primary outline-none"
            />
            <span className="font-medium">All Inclusive</span>
          </div>
          <span className="text-sm font-semibold text-primary">
            {allInclusivePrice > 0
              ? `+₦${allInclusivePrice.toLocaleString()} / day`
              : "Complimentary"}
          </span>
        </label>
      </div>

      <div className="mt-4 flex flex-col gap-4 rounded-xl bg-gray-50 p-4">
        <div>
          <h1 className="font-medium">Selected Plan: </h1>
          <p className="text-sm text-gray-600">{summary} </p>
        </div>

        {mealPlan.allInclusive || mealPlan.breakfast || mealPlan.dinner ? (
          <div>
            <h1 className="font-medium">Price</h1>
            <p className="text-sm text-gray-600">
              ₦ {selectedMealPrice?.toLocaleString()} / day
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
