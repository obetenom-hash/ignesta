"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type DayHoursInput = {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
};

type ActionResult = { ok: true } | { ok: false; error: string };

export async function updateBusinessHours(
  days: DayHoursInput[]
): Promise<ActionResult> {
  for (const day of days) {
    if (day.isOpen && day.openTime >= day.closeTime) {
      return { ok: false, error: "Opening time must be before closing time." };
    }
  }

  await Promise.all(
    days.map((day) =>
      prisma.businessHours.update({
        where: { dayOfWeek: day.dayOfWeek },
        data: {
          isOpen: day.isOpen,
          openTime: day.isOpen ? day.openTime : null,
          closeTime: day.isOpen ? day.closeTime : null,
        },
      })
    )
  );

  revalidatePath("/admin/dashboard/hours");
  revalidatePath("/book");
  revalidatePath("/");
  return { ok: true };
}
