import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import toast from "react-hot-toast";
import Modal from "@/components/modal";
import { BookingByIdResponseBookings } from "@/api/hooks/types";
import { useUpdateBooking } from "@/api/hooks/useBooking";
import { formatDateOnly, parseCalendarDate } from "@/utils/format-date";

interface AdditionalGuestForm {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
}

interface EditBookingModalProps {
  booking: BookingByIdResponseBookings;
  isOpen: boolean;
  onClose: () => void;
}

const formatNgn = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(value);

export default function EditBookingModal({ booking, isOpen, onClose }: EditBookingModalProps) {
  const { mutate: updateBooking, isPending } = useUpdateBooking();

  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [breakfast, setBreakfast] = useState(false);
  const [dinner, setDinner] = useState(false);
  const [allInclusive, setAllInclusive] = useState(false);
  const [guests, setGuests] = useState<AdditionalGuestForm[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setCheckInDate(formatDateOnly(booking.checkInDate) || "");
    setCheckOutDate(formatDateOnly(booking.checkOutDate) || "");
    setBreakfast(Boolean(booking.breakfast));
    setDinner(Boolean(booking.dinner));
    setAllInclusive(Boolean(booking.allInclusive));
    setGuests(
      (booking.guests || []).map((g) => ({
        firstName: g.firstName || "",
        lastName: g.lastName || "",
        email: g.email || "",
        phoneNumber: g.phoneNumber || g.phone || "",
      })),
    );
  }, [booking, isOpen]);

  const maxGuests = Number(booking.roomTypeId?.maxGuests) || 1;
  const maxAdditionalGuests = Math.max(0, maxGuests - 1);
  const guestCount = 1 + guests.length;

  const { totalNights, roomSubtotal, mealsTotal, estimatedTotal, datesValid } = useMemo(() => {
    const start = parseCalendarDate(checkInDate);
    const end = parseCalendarDate(checkOutDate);
    if (!start || !end || end <= start) {
      return {
        totalNights: 0,
        roomSubtotal: 0,
        mealsTotal: 0,
        estimatedTotal: 0,
        datesValid: false,
      };
    }

    const diffDays = Math.max(
      Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)),
      1,
    );
    const nightlyRate = Number(booking.roomTypeId?.basePrice ?? booking.pricePerNight ?? 0);
    const roomCost = nightlyRate * diffDays;

    let mealPerDay = 0;
    if (allInclusive) {
      mealPerDay = Number(booking.roomTypeId?.allInclusivePrice ?? 0);
    } else {
      if (breakfast) mealPerDay += Number(booking.roomTypeId?.breakfastPrice ?? 0);
      if (dinner) mealPerDay += Number(booking.roomTypeId?.dinnerPrice ?? 0);
    }

    const mealCost = mealPerDay * guestCount * diffDays;
    return {
      totalNights: diffDays,
      roomSubtotal: roomCost,
      mealsTotal: mealCost,
      estimatedTotal: roomCost + mealCost,
      datesValid: true,
    };
  }, [
    allInclusive,
    booking.pricePerNight,
    booking.roomTypeId?.allInclusivePrice,
    booking.roomTypeId?.basePrice,
    booking.roomTypeId?.breakfastPrice,
    booking.roomTypeId?.dinnerPrice,
    breakfast,
    checkInDate,
    checkOutDate,
    dinner,
    guestCount,
  ]);

  const handleAddGuest = () => {
    if (guests.length >= maxAdditionalGuests) {
      toast.error(`This room supports at most ${maxGuests} guests total.`);
      return;
    }
    setGuests((prev) => [...prev, { firstName: "", lastName: "", email: "", phoneNumber: "" }]);
  };

  const handleRemoveGuest = (index: number) => {
    setGuests((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGuestChange = (index: number, field: keyof AdditionalGuestForm, value: string) => {
    setGuests((prev) => prev.map((g, i) => (i === index ? { ...g, [field]: value } : g)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!datesValid) {
      toast.error("Check-out date must be after check-in date.");
      return;
    }

    if (guestCount > maxGuests) {
      toast.error(`Maximum ${maxGuests} guests allowed for this room.`);
      return;
    }

    for (const g of guests) {
      if (!g.firstName.trim() || !g.lastName.trim()) {
        toast.error("Each additional guest must have a first and last name.");
        return;
      }
    }

    updateBooking(
      {
        bookingId: booking._id,
        checkInDate,
        checkOutDate,
        breakfast: allInclusive ? false : breakfast,
        dinner: allInclusive ? false : dinner,
        allInclusive,
        guests: guests.map((g) => ({
          firstName: g.firstName.trim(),
          lastName: g.lastName.trim(),
          ...(g.email.trim() ? { email: g.email.trim() } : {}),
          ...(g.phoneNumber.trim() ? { phoneNumber: g.phoneNumber.trim() } : {}),
        })),
      },
      {
        onSuccess: () => {
          onClose();
        },
      },
    );
  };

  return (
    <Modal
      isModalClosed={!isOpen}
      closeModal={onClose}
      parentClassName="!py-6 md:!py-10 flex items-center bg-text/45 justify-center"
      className="w-11/12 max-w-2xl"
    >
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-4">
          <div>
            <h2 className="font-lora text-xl font-bold text-text">Edit Booking</h2>
            <p className="mt-0.5 text-xs text-accent">
              {booking.roomTypeId?.name} · Max {maxGuests} guest{maxGuests > 1 ? "s" : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-grey transition hover:bg-neutral-100"
          >
            <Icon icon="lucide:x" className="size-5" />
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="edit-checkin" className="block text-xs font-semibold text-text">
                Check-in Date
              </label>
              <input
                id="edit-checkin"
                type="date"
                required
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="edit-checkout" className="block text-xs font-semibold text-text">
                Check-out Date
              </label>
              <input
                id="edit-checkout"
                type="date"
                required
                min={checkInDate || undefined}
                value={checkOutDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Meal Plan */}
          <div>
            <p className="text-xs font-semibold text-text">Meal Plan</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-xs font-medium text-text hover:border-primary/60">
                <input
                  type="checkbox"
                  checked={breakfast}
                  disabled={allInclusive}
                  onChange={(e) => setBreakfast(e.target.checked)}
                  className="accent-primary"
                />
                <span>Breakfast ({formatNgn(booking.roomTypeId?.breakfastPrice ?? 0)})</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-xs font-medium text-text hover:border-primary/60">
                <input
                  type="checkbox"
                  checked={dinner}
                  disabled={allInclusive}
                  onChange={(e) => setDinner(e.target.checked)}
                  className="accent-primary"
                />
                <span>Dinner ({formatNgn(booking.roomTypeId?.dinnerPrice ?? 0)})</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 px-3 py-2.5 text-xs font-medium text-text hover:border-primary/60">
                <input
                  type="checkbox"
                  checked={allInclusive}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setAllInclusive(checked);
                    if (checked) {
                      setBreakfast(false);
                      setDinner(false);
                    }
                  }}
                  className="accent-primary"
                />
                <span>All Inclusive ({formatNgn(booking.roomTypeId?.allInclusivePrice ?? 0)})</span>
              </label>
            </div>
          </div>

          {/* Additional Guests */}
          <div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-text">
                  Additional Guests ({guests.length} / {maxAdditionalGuests})
                </p>
                <p className="text-[11px] text-grey">
                  You (account holder) are automatically Guest 1. Total guests: {guestCount}.
                </p>
              </div>
              {guests.length < maxAdditionalGuests && (
                <button
                  type="button"
                  onClick={handleAddGuest}
                  className="inline-flex items-center gap-1 rounded-lg border border-primary/40 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/5"
                >
                  <Icon icon="lucide:plus" className="size-3.5" />
                  <span>Add Guest</span>
                </button>
              )}
            </div>

            {guests.length > 0 && (
              <div className="mt-3 space-y-3">
                {guests.map((guest, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-text">
                        Additional Guest {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveGuest(idx)}
                        className="text-xs font-medium text-error hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="First name *"
                        value={guest.firstName}
                        onChange={(e) => handleGuestChange(idx, "firstName", e.target.value)}
                        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Last name *"
                        value={guest.lastName}
                        onChange={(e) => handleGuestChange(idx, "lastName", e.target.value)}
                        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
                      />
                      <input
                        type="email"
                        placeholder="Email (optional)"
                        value={guest.email}
                        onChange={(e) => handleGuestChange(idx, "email", e.target.value)}
                        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="Phone (optional)"
                        value={guest.phoneNumber}
                        onChange={(e) => handleGuestChange(idx, "phoneNumber", e.target.value)}
                        className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs text-text focus:border-primary focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Recalculated Total */}
          <div className="rounded-xl border border-[#E6D6B8] bg-[#FDF9F0] p-4 text-xs">
            <div className="flex items-center justify-between text-accent">
              <span>
                Room ({totalNights} night{totalNights === 1 ? "" : "s"})
              </span>
              <span className="font-semibold tabular-nums text-text">
                {formatNgn(roomSubtotal)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-accent">
              <span>
                Meals ({guestCount} guest{guestCount === 1 ? "" : "s"})
              </span>
              <span className="font-semibold tabular-nums text-text">{formatNgn(mealsTotal)}</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-[#E6D6B8] pt-2.5 text-sm font-bold text-primary">
              <span>Updated Total</span>
              <span className="tabular-nums">{formatNgn(estimatedTotal)}</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3 border-t border-neutral-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-xs font-medium text-accent hover:bg-neutral-50 sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isPending || !datesValid}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-xs font-medium text-white transition hover:bg-[#B89247] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            {isPending && <Icon icon="eos-icons:loading" className="size-4" />}
            <span>{isPending ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
}
