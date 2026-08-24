import { prisma } from "@/lib/prisma";
import type { DayHours } from "@/lib/business-info";

/** Fetches the admin-configured weekly schedule as a day-of-week -> hours map. */
export async function getBusinessHoursMap(): Promise<Record<number, DayHours>> {
  const rows = await prisma.businessHours.findMany();
  const map: Record<number, DayHours> = {};
  for (const row of rows) {
    map[row.dayOfWeek] =
      row.isOpen && row.openTime && row.closeTime
        ? { open: row.openTime, close: row.closeTime }
        : null;
  }
  return map;
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "pm" : "am";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour12} ${period}` : `${hour12}:${m.toString().padStart(2, "0")} ${period}`;
}

export type HoursDisplayRow = { day: string; hours: string };

/** Formatted Sun→Sat schedule for public display (Contact section, footer). */
export async function getHoursDisplay(): Promise<HoursDisplayRow[]> {
  const rows = await prisma.businessHours.findMany({ orderBy: { dayOfWeek: "asc" } });
  // Display Monday-first to match the site's existing convention.
  const ordered = [...rows.slice(1), rows[0]];
  return ordered.map((row) => ({
    day: DAY_NAMES[row.dayOfWeek],
    hours:
      row.isOpen && row.openTime && row.closeTime
        ? `${formatTime(row.openTime)} – ${formatTime(row.closeTime)}`
        : "Closed",
  }));
}
