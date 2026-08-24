"use server";

import { headers } from "next/headers";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendAdminNotification } from "@/lib/mailer";
import { formatPrice } from "@/lib/format";
import { getBusinessHoursMap } from "@/lib/business-hours-db";
import {
  addMinutesToTime,
  dateToISODate,
  generateDaySlots,
  isBusinessDay,
  parseDateOnly,
  timeToMinutes,
} from "@/lib/booking-slots";

const BLOCKING_STATUSES = ["PENDING", "CONFIRMED", "COMPLETED"] as const;

export type ChainItemInput = {
  serviceId: string;
  stylistId: string; // a real stylist id, or "any"
};

type ResolvedChainItem = {
  serviceId: string;
  stylistId: string;
  durationMinutes: number;
  eligibleStylistIds: string[]; // the pool to check if stylistId === "any"
};

async function resolveChainItems(
  items: ChainItemInput[]
): Promise<ResolvedChainItem[] | null> {
  const services = await prisma.service.findMany({
    where: { id: { in: items.map((i) => i.serviceId) } },
    include: { stylists: { where: { isActive: true }, select: { id: true } } },
  });
  const serviceMap = new Map(services.map((s) => [s.id, s]));

  const resolved: ResolvedChainItem[] = [];
  for (const item of items) {
    const service = serviceMap.get(item.serviceId);
    if (!service) return null;
    resolved.push({
      serviceId: item.serviceId,
      stylistId: item.stylistId,
      durationMinutes: service.durationMinutes,
      eligibleStylistIds:
        item.stylistId === "any"
          ? service.stylists.map((s) => s.id)
          : [item.stylistId],
    });
  }
  return resolved;
}

/**
 * For a chain of services booked back-to-back starting at one time, returns
 * the candidate start times where every item in the chain can be assigned a
 * free stylist for its (sequential) sub-window.
 */
export async function getChainAvailableSlots(
  items: ChainItemInput[],
  date: string
): Promise<string[]> {
  const resolved = await resolveChainItems(items);
  if (!resolved || resolved.length === 0) return [];

  const businessHours = await getBusinessHoursMap();
  const totalDuration = resolved.reduce((sum, i) => sum + i.durationMinutes, 0);
  const daySlots = generateDaySlots(date, totalDuration, businessHours);
  if (daySlots.length === 0) return [];

  const allStylistIds = Array.from(
    new Set(resolved.flatMap((i) => i.eligibleStylistIds))
  );
  if (allStylistIds.length === 0) return [];

  const bookings = await prisma.booking.findMany({
    where: {
      stylistId: { in: allStylistIds },
      appointmentDate: parseDateOnly(date),
      status: { in: [...BLOCKING_STATUSES] },
    },
    select: { stylistId: true, startTime: true, endTime: true },
  });

  const bookingsByStylist = new Map<string, { startTime: string; endTime: string }[]>();
  for (const b of bookings) {
    const list = bookingsByStylist.get(b.stylistId) ?? [];
    list.push(b);
    bookingsByStylist.set(b.stylistId, list);
  }

  const isStylistFree = (stylistId: string, start: string, end: string) =>
    !(bookingsByStylist.get(stylistId) ?? []).some(
      (b) => start < b.endTime && b.startTime < end
    );

  const now = new Date();
  const isToday = date === dateToISODate(now);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const validSlots = daySlots.filter((candidateStart) => {
    if (isToday && timeToMinutes(candidateStart) <= nowMinutes) return false;

    let cursor = candidateStart;
    for (const item of resolved) {
      const itemEnd = addMinutesToTime(cursor, item.durationMinutes);
      const hasFreeStylist = item.eligibleStylistIds.some((sid) =>
        isStylistFree(sid, cursor, itemEnd)
      );
      if (!hasFreeStylist) return false;
      cursor = itemEnd;
    }
    return true;
  });

  return validSlots;
}

/** Returns "YYYY-MM-DD" dates in the given month with at least one valid chain start time. */
export async function getChainMonthAvailability(
  items: ChainItemInput[],
  year: number,
  month: number
): Promise<string[]> {
  const resolved = await resolveChainItems(items);
  if (!resolved || resolved.length === 0) return [];

  const businessHours = await getBusinessHoursMap();
  const totalDuration = resolved.reduce((sum, i) => sum + i.durationMinutes, 0);

  const allStylistIds = Array.from(
    new Set(resolved.flatMap((i) => i.eligibleStylistIds))
  );
  if (allStylistIds.length === 0) return [];

  const monthStart = new Date(year, month - 1, 1);
  const monthEnd = new Date(year, month, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const rangeStart = monthStart < today ? today : monthStart;
  if (rangeStart > monthEnd) return [];

  const bookings = await prisma.booking.findMany({
    where: {
      stylistId: { in: allStylistIds },
      appointmentDate: { gte: rangeStart, lte: monthEnd },
      status: { in: [...BLOCKING_STATUSES] },
    },
    select: { stylistId: true, appointmentDate: true, startTime: true, endTime: true },
  });

  const now = new Date();
  const availableDates: string[] = [];

  for (let d = new Date(rangeStart); d <= monthEnd; d.setDate(d.getDate() + 1)) {
    const dateISO = dateToISODate(d);
    if (!isBusinessDay(dateISO, businessHours)) continue;

    const daySlots = generateDaySlots(dateISO, totalDuration, businessHours);
    if (daySlots.length === 0) continue;

    const dayBookings = bookings.filter((b) => dateToISODate(b.appointmentDate) === dateISO);
    const bookingsByStylist = new Map<string, { startTime: string; endTime: string }[]>();
    for (const b of dayBookings) {
      const list = bookingsByStylist.get(b.stylistId) ?? [];
      list.push(b);
      bookingsByStylist.set(b.stylistId, list);
    }
    const isStylistFree = (stylistId: string, start: string, end: string) =>
      !(bookingsByStylist.get(stylistId) ?? []).some(
        (b) => start < b.endTime && b.startTime < end
      );

    const isToday = dateISO === dateToISODate(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const hasValidSlot = daySlots.some((candidateStart) => {
      if (isToday && timeToMinutes(candidateStart) <= nowMinutes) return false;
      let cursor = candidateStart;
      for (const item of resolved) {
        const itemEnd = addMinutesToTime(cursor, item.durationMinutes);
        const hasFreeStylist = item.eligibleStylistIds.some((sid) =>
          isStylistFree(sid, cursor, itemEnd)
        );
        if (!hasFreeStylist) return false;
        cursor = itemEnd;
      }
      return true;
    });

    if (hasValidSlot) availableDates.push(dateISO);
  }

  return availableDates;
}

export type CartItemInput = {
  serviceId: string;
  stylistId: string; // a real stylist id, or "any"
};

export type PaymentMethod = "whatsapp" | "pay_later";

export type SubmitBookingCartInput = {
  items: CartItemInput[];
  date: string; // YYYY-MM-DD — single date for the whole back-to-back chain
  startTime: string; // HH:mm — start of the first service; the rest follow on
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentAmount?: number;
};

export type BookedItemResult = {
  serviceName: string;
  stylistName: string;
  date: string;
  startTime: string;
  endTime: string;
  price: number;
};

export type SubmitBookingResult =
  | {
      ok: true;
      reference: string;
      items: BookedItemResult[];
      total: number;
      paymentMethod: PaymentMethod;
      paymentAmount?: number;
    }
  | { ok: false; error: string };

export async function submitBookingCart(
  input: SubmitBookingCartInput
): Promise<SubmitBookingResult> {
  const clientName = input.clientName.trim();
  const clientEmail = input.clientEmail.trim();
  const clientPhone = input.clientPhone.trim();

  if (!clientName || !clientEmail || !clientPhone) {
    return { ok: false, error: "Please fill in your name, email, and phone number." };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(clientEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (input.items.length === 0) {
    return { ok: false, error: "Your booking is empty — add at least one service." };
  }
  const businessHours = await getBusinessHoursMap();
  if (!isBusinessDay(input.date, businessHours)) {
    return { ok: false, error: "The salon is closed on the selected date." };
  }

  if (input.paymentMethod === "whatsapp") {
    const services = await prisma.service.findMany({
      where: { id: { in: input.items.map((i) => i.serviceId) } },
      select: { id: true, price: true },
    });
    const priceById = new Map(services.map((s) => [s.id, s.price]));
    const total = input.items.reduce(
      (sum, i) => sum + (priceById.get(i.serviceId) ?? 0),
      0
    );
    const minDeposit = Math.round(total * 0.5);
    const paymentAmount = input.paymentAmount ?? 0;
    if (paymentAmount < minDeposit) {
      return {
        ok: false,
        error: `A minimum payment of ${formatPrice(minDeposit)} (50% of total) is required.`,
      };
    }
    if (paymentAmount > total) {
      return { ok: false, error: `Payment amount can't exceed the total, ${formatPrice(total)}.` };
    }
  }

  const notes = input.notes?.trim() || null;
  const groupId = crypto.randomUUID();

  try {
    const created = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { email: clientEmail },
        update: { name: clientName, phone: clientPhone },
        create: { name: clientName, email: clientEmail, phone: clientPhone },
      });

      type BookingWithRelations = Prisma.BookingGetPayload<{
        include: { stylist: true; service: true };
      }>;
      const bookings: BookingWithRelations[] = [];
      const appointmentDate = parseDateOnly(input.date);
      let cursor = input.startTime;

      for (const item of input.items) {
        const service = await tx.service.findUnique({
          where: { id: item.serviceId },
          include: { stylists: { where: { isActive: true } } },
        });
        if (!service) {
          throw new Error("One of the selected services is no longer available.");
        }

        const itemStart = cursor;
        const itemEnd = addMinutesToTime(itemStart, service.durationMinutes);

        const candidateStylistIds =
          item.stylistId === "any"
            ? service.stylists.map((s) => s.id)
            : [item.stylistId];

        if (candidateStylistIds.length === 0) {
          throw new Error(`No stylist is available for ${service.name}.`);
        }

        const conflicts = await tx.booking.findMany({
          where: {
            stylistId: { in: candidateStylistIds },
            appointmentDate,
            status: { in: [...BLOCKING_STATUSES] },
          },
          select: { stylistId: true, startTime: true, endTime: true },
        });

        const isFree = (sid: string) =>
          !conflicts.some(
            (c) =>
              c.stylistId === sid &&
              itemStart < c.endTime &&
              c.startTime < itemEnd
          );

        const chosenStylistId = candidateStylistIds.find(isFree);
        if (!chosenStylistId) {
          throw new Error(
            `${service.name} at ${itemStart} is no longer available — please choose another slot.`
          );
        }

        const booking = await tx.booking.create({
          data: {
            clientName,
            clientEmail,
            clientPhone,
            customerId: customer.id,
            stylistId: chosenStylistId,
            serviceId: item.serviceId,
            appointmentDate,
            startTime: itemStart,
            endTime: itemEnd,
            notes,
            status: "PENDING",
            groupId,
            paymentMethod: input.paymentMethod,
            paymentAmount: input.paymentMethod === "whatsapp" ? input.paymentAmount : null,
          },
          include: { stylist: true, service: true },
        });

        bookings.push(booking);
        cursor = itemEnd;
      }

      return bookings;
    });

    const referrer = (await headers()).get("referer") ?? undefined;
    await prisma.analyticsEvent.create({
      data: { eventType: "BOOKING_COMPLETE", path: "/book", referrer },
    });

    const items: BookedItemResult[] = created.map((b) => ({
      serviceName: b.service.name,
      stylistName: b.stylist.name,
      date: dateToISODate(b.appointmentDate),
      startTime: b.startTime,
      endTime: b.endTime,
      price: b.service.price,
    }));
    const total = items.reduce((sum, i) => sum + i.price, 0);
    const reference = groupId.slice(-8).toUpperCase();

    await sendAdminNotification({
      subject: `New booking — ${clientName} (${reference})`,
      html: `
        <h2>New Booking Received</h2>
        <p><strong>Reference:</strong> ${reference}</p>
        <p><strong>Client:</strong> ${clientName} — ${clientEmail} — ${clientPhone}</p>
        <ul>
          ${items
            .map(
              (i) =>
                `<li>${i.serviceName} with ${i.stylistName} — ${i.date} ${i.startTime}-${i.endTime} — ${formatPrice(i.price)}</li>`
            )
            .join("")}
        </ul>
        <p><strong>Total:</strong> ${formatPrice(total)}</p>
        <p><strong>Payment:</strong> ${
          input.paymentMethod === "whatsapp"
            ? `Customer claims to have paid ${formatPrice(input.paymentAmount ?? 0)} and will send evidence via WhatsApp.`
            : "Customer chose to pay at the salon."
        }</p>
        ${notes ? `<p><strong>Notes:</strong> ${notes}</p>` : ""}
        <p>Log in to the admin dashboard to confirm this booking: <a href="${process.env.SITE_URL || "http://localhost:3000"}/admin/login">${process.env.SITE_URL || "http://localhost:3000"}/admin/login</a></p>
      `,
    });

    return {
      ok: true,
      reference,
      items,
      total,
      paymentMethod: input.paymentMethod,
      paymentAmount: input.paymentMethod === "whatsapp" ? input.paymentAmount : undefined,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not complete the booking.";
    return { ok: false, error: message };
  }
}

export async function logBookingStart(): Promise<void> {
  const referrer = (await headers()).get("referer") ?? undefined;
  await prisma.analyticsEvent.create({
    data: { eventType: "BOOKING_START", path: "/book", referrer },
  });
}
