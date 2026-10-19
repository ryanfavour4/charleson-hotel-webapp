import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "@/styles/calender.css";
import { Icon } from "@iconify/react";
import { useState, useEffect } from "react";
import { LooseValue } from "react-calendar/dist/shared/types.js";

interface CustomCalendarProps {
  onChange: (e: Date[]) => void;
  minDate?: Date;
  startValue?: Date | null;
  endValue?: Date | null;
  selectRange?: boolean;
}

// Helper function to add 1 day to a date
const getNextDay = (date: Date): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  return next;
};

export default function CustomCalendar({
  onChange,
  minDate,
  startValue,
  endValue,
  selectRange = true,
}: CustomCalendarProps) {
  const baseMinDate = minDate || new Date();

  // Default to today and tomorrow so check-in/out are never identical
  const [value, setValue] = useState<LooseValue>([new Date(), getNextDay(new Date())]);

  useEffect(() => {
    if (startValue && endValue) {
      setValue([startValue, endValue]);
    }
  }, [endValue, startValue]);

  // Dynamic minDate: if check-in (startValue) exists, minimum allowed check-out is startValue + 1 day
  const effectiveMinDate = startValue ? getNextDay(startValue) : minDate;

  const handleDateChange = (selectedDate: LooseValue) => {
    if (Array.isArray(selectedDate)) {
      const [start, end] = selectedDate as [Date, Date];

      if (start && end) {
        // Check if start and end dates are the exact same day
        const isSameDay =
          start.getFullYear() === end.getFullYear() &&
          start.getMonth() === end.getMonth() &&
          start.getDate() === end.getDate();

        // If same day selected, force check-out to be check-in + 1 day
        const adjustedEnd = isSameDay ? getNextDay(start) : end;
        const dateRange = [start, adjustedEnd];

        setValue(dateRange as LooseValue);
        onChange(dateRange);
        console.log(dateRange);
        return;
      }
    }

    setValue(selectedDate);
  };

  // Clear button handler: resets local state and signals parent to reset startValue/endValue
  const handleClear = () => {
    const fallbackRange = [baseMinDate, getNextDay(baseMinDate)];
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
          minDate={effectiveMinDate}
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
          onClick={handleClear}
          className="mt-5 flex gap-1 border-b-2 border-primary px-2 py-px text-sm font-medium text-primary"
        >
          <Icon icon="ci:calendar-close" className="translate-y-[0.2rem]" width={15} height={15} />
          <span>Clear</span>
        </button>
      </div>
    </div>
  );
}
