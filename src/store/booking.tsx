// store/booking.ts
import { LSBookingFilterType } from "@/sections/rooms-page/room-list";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface mealPrice {
  allInclusivePrice?: number;
  breakfastPrice?: number;
  dinnerPrice?: number;
}
export interface MealPlanSelection {
  breakfast: boolean;
  dinner: boolean;
  allInclusive: boolean;
}

const DEFAULT_MEAL_PLAN: MealPlanSelection = {
  breakfast: false,
  dinner: false,
  allInclusive: false,
};

export const normalizeMealPlan = (value?: Partial<MealPlanSelection> | null): MealPlanSelection => {
  const allInclusive = Boolean(value?.allInclusive);
  return {
    breakfast: allInclusive ? false : Boolean(value?.breakfast),
    dinner: allInclusive ? false : Boolean(value?.dinner),
    allInclusive,
  };
};

interface BookingStore {
  bookingFilters: LSBookingFilterType | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mealPrice: mealPrice | null;
  selectedMealPlan: MealPlanSelection;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setMealPrice: (price: mealPrice) => void;
  setSelectedMealPlan: (
    mealPlan: MealPlanSelection | ((prev: MealPlanSelection) => MealPlanSelection),
  ) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setBookingFilters: (filters: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  bookingResponse: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setBookingResponse: (data: any) => void;
  clearBookingResponse: () => void;
}

export const useBookingStore = create<BookingStore>()(
  persist(
    (set) => ({
      bookingFilters: {
        checkInDate: null,
        checkOutDate: null,
        guests: "",
      },
      mealPrice: {
        allInclusivePrice: 0,
        breakfastPrice: 0,
        dinnerPrice: 0,
      },
      selectedMealPlan: DEFAULT_MEAL_PLAN,
      setMealPrice: (price) => set({ mealPrice: price }),
      setSelectedMealPlan: (mealPlan) =>
        set((state) => {
          const current = normalizeMealPlan(state.selectedMealPlan);
          const next = typeof mealPlan === "function" ? mealPlan(current) : mealPlan;
          return { selectedMealPlan: normalizeMealPlan(next) };
        }),
      bookingResponse: null,
      setBookingResponse: (data) => set({ bookingResponse: data }),
      setBookingFilters: (filters) => set({ bookingFilters: filters }),
      clearBookingResponse: () =>
        set({ bookingResponse: null, bookingFilters: null, selectedMealPlan: DEFAULT_MEAL_PLAN }),
    }),
    {
      name: "booking-storage",
    },
  ),
);
