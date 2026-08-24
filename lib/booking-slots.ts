import type { DayHours } from "@/lib/business-info";

export type BusinessHoursMap = Record<number, DayHours>;

export const SLOT_INTERVAL_MINUTES = 30;

export type BookingWindow = { startTime: string; endTime: string };

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60)
    .toString()
    .padStart(2, "0");
  const m = (totalMinutes % 60).toString().padStart(2, "0");
  return `${h}:${m}`;
}

/** Parses a "YYYY-MM-DD" string as a local calendar date (no timezone shift). */
export function parseDateOnly(dateISO: string): Date {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function dateToISODate(date: Date): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const d = date.getDate().toString().padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** All theoretical slot start times for a day, ignoring existing bookings. */
export function generateDaySlots(
  dateISO: string,
  durationMinutes: number,
  businessHours: BusinessHoursMap
): string[] {
  const date = parseDateOnly(dateISO);
  const hours = businessHours[date.getDay()];
  if (!hours) return [];

  const openMinutes = timeToMinutes(hours.open);
  const closeMinutes = timeToMinutes(hours.close);
  const lastStart = closeMinutes - durationMinutes;

  const slots: string[] = [];
  for (
    let start = openMinutes;
    start <= lastStart;
    start += SLOT_INTERVAL_MINUTES
  ) {
    slots.push(minutesToTime(start));
  }
  return slots;
}

export function slotsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Filters theoretical day slots down to ones that don't overlap existing
 * bookings, and (for today) haven't already passed.
 */
export function filterAvailableSlots(
  daySlots: string[],
  durationMinutes: number,
  existingBookings: BookingWindow[],
  dateISO: string,
  now: Date = new Date()
): string[] {
  const isToday = dateISO === dateToISODate(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return daySlots.filter((slot) => {
    const start = timeToMinutes(slot);
    const end = start + durationMinutes;

    if (isToday && start <= nowMinutes) return false;

    return !existingBookings.some((booking) =>
      slotsOverlap(
        start,
        end,
        timeToMinutes(booking.startTime),
        timeToMinutes(booking.endTime)
      )
    );
  });
}

export function addMinutesToTime(time: string, minutes: number): string {
  return minutesToTime(timeToMinutes(time) + minutes);
}

export function isBusinessDay(
  dateISO: string,
  businessHours: BusinessHoursMap
): boolean {
  return businessHours[parseDateOnly(dateISO).getDay()] !== null;
}
