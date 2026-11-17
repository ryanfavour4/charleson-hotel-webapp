import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "@/styles/calender.css";
import { Icon } from "@iconify/react";
import { useState, useEffect } from "react";
import { LooseValue } from "react-calendar/dist/shared/types.js";

interface CustomCalendarProps {
  onChange: (e: Date[]) => void;
  minDate?: Date;
  startValue?: Date | string | null;
  endValue?: Date | string | null;
  selectRange?: boolean;
}

// Helper function to add 1 day to a date
const getNextDay = (date: Date): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  next.setHours(0, 0, 0, 0);
  return next;
};

const toMidnightDate = (val: Date | string | null | undefined): Date | null => {
  if (!val) return null;
  if (typeof val === "string") {
    const ymd = val.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (ymd) {
      return new Date(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10));
    }
  }
  const d = val instanceof Date ? new Date(val.getTime()) : new Date(val);
  if (isNaN(d.getTime())) return null;
  d.setHours(0, 0, 0, 0);
  return d;
};

export default function CustomCalendar({
  onChange,
  minDate,
  startValue,
  endValue,
  selectRange = true,
}: CustomCalendarProps) {
  // Normalize today's date to midnight so today is always selectable
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const baseMinDate = minDate ? toMidnightDate(minDate) || today : today;

  const initialStart = toMidnightDate(startValue);
  const initialEnd = toMidnightDate(endValue);

  // Default to today and tomorrow so check-in/out are never identical
  const [value, setValue] = useState<LooseValue>(() => {
    if (initialStart && initialEnd) return [initialStart, initialEnd];
    if (initialStart) return [initialStart, getNextDay(initialStart)];
    return [today, getNextDay(today)];
  });

  useEffect(() => {
    const start = toMidnightDate(startValue);
    const end = toMidnightDate(endValue);
    if (start && end) {
      setValue([start, end]);
    } else if (start) {
      setValue([start, getNextDay(start)]);
    }
  }, [endValue, startValue]);

  const handleDateChange = (selectedDate: LooseValue) => {
    if (Array.isArray(selectedDate)) {
      const [start, end] = selectedDate as [Date, Date];

      if (start && end) {
        const normStart = toMidnightDate(start)!;
        const normEnd = toMidnightDate(end)!;

        // Check if start and end dates are the exact same day
        const isSameDay = normStart.getTime() === normEnd.getTime();

        // If same day selected, force check-out to be check-in + 1 day
        const adjustedEnd = isSameDay ? getNextDay(normStart) : normEnd;
        const dateRange = [normStart, adjustedEnd];

        setValue(dateRange as LooseValue);
        onChange(dateRange);
        return;
      }
    }

    setValue(selectedDate);
  };

  // Clear button handler: resets local state and signals parent to reset startValue/endValue
  const handleClear = () => {
    const fallbackRange = [today, getNextDay(today)];
    setValue(fallbackRange as LooseValue);
    onChange([]); // Emits empty array so parent can set startValue & endValue to null
  };

  return (
    <div className="flex justify-center">
      <div className="min-h-[200px] w-full rounded-lg bg-white p-4 shadow-xl md:p-6">
        <Calendar
          selectRange={selectRange}
          onChange={handleDateChange}
          value={value as LooseValue}
          className="calendar w-full"
          minDate={baseMinDate}
          prev2Label={null}
          next2Label={null}
          prevLabel={
            <Icon
              icon="material-symbols-light:chevron-left-rounded"
              className="h-10 w-10 rounded-full border border-primary p-2 text-primary"
            />
          }
          nextLabel={
            <Icon
              icon="material-symbols-light:chevron-right-rounded"
              className="h-10 w-10 rounded-full border border-primary p-2 text-primary"
            />
          }
        />
        <button
          type="button"
          onClick={handleClear}
          className="mt-5 flex gap-1 border-b-2 border-primary px-2 py-px text-sm font-medium text-primary cursor-pointer"
        >
          <Icon icon="ci:calendar-close" className="translate-y-[0.2rem]" width={15} height={15} />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
