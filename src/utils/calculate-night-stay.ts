/**
 * Calculates the exact number of nights between check-in and check-out dates.
 * Handles Date objects, ISO strings, timezone offsets, and end-of-day timestamps (e.g. 23:59:59.999).
 *
 * Guaranteed results:
 * - 19 November to 20 November = 1 night
 * - 19 November to 21 November = 2 nights
 * - 19 November to 22 November = 3 nights
 */
export const calculateNights = (
  checkIn: Date | string | null | undefined,
  checkOut: Date | string | null | undefined,
): number => {
  if (!checkIn || !checkOut) return 0;

  const parseYMD = (date: Date | string): [number, number, number] | null => {
    if (typeof date === "string") {
      const match = date.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (match) {
        return [parseInt(match[1], 10), parseInt(match[2], 10) - 1, parseInt(match[3], 10)];
      }
    }
    const d = date instanceof Date ? date : new Date(date);
    if (isNaN(d.getTime())) return null;
    return [d.getFullYear(), d.getMonth(), d.getDate()];
  };

  const p1 = parseYMD(checkIn);
  const p2 = parseYMD(checkOut);

  if (!p1 || !p2) return 0;

  // Use UTC day boundaries to eliminate all daylight saving and timezone skew
  const utc1 = Date.UTC(p1[0], p1[1], p1[2]);
  const utc2 = Date.UTC(p2[0], p2[1], p2[2]);
  const ONE_DAY = 1000 * 60 * 60 * 24;

  const diffDays = Math.round((utc2 - utc1) / ONE_DAY);
  return Math.max(0, diffDays);
};
