"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sendCustomerEmail } from "@/lib/mailer";
import { sendCustomerSms } from "@/lib/sms";
import { formatPrice } from "@/lib/format";
import { SALON_NAME, SALON_ADDRESS, SALON_PHONE } from "@/lib/business-info";

const VALID_STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
type BookingStatusValue = (typeof VALID_STATUSES)[number];

function formatAppointmentDate(date: Date): string {
  return date.toLocaleDateString("en-NG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatusValue
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!VALID_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status." };
  }
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
      include: { service: true, stylist: true },
    });

    revalidatePath("/admin/dashboard/bookings");
    revalidatePath("/admin/dashboard");

    if (status === "CONFIRMED") {
      await sendCustomerEmail({
        to: booking.clientEmail,
        subject: `Your booking is confirmed — ${SALON_NAME}`,
        html: `
          <h2>Your Appointment is Confirmed</h2>
          <p>Hi ${booking.clientName},</p>
          <p>Your booking has been confirmed:</p>
          <ul>
            <li><strong>Service:</strong> ${booking.service.name}</li>
            <li><strong>Stylist:</strong> ${booking.stylist.name}</li>
            <li><strong>Date:</strong> ${booking.appointmentDate.toLocaleDateString("en-NG", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</li>
            <li><strong>Time:</strong> ${booking.startTime} &ndash; ${booking.endTime}</li>
            <li><strong>Price:</strong> ${formatPrice(booking.service.price)}</li>
          </ul>
          <p>We look forward to seeing you at ${SALON_NAME}, ${SALON_ADDRESS}.</p>
          <p>Questions? Call or WhatsApp us at ${SALON_PHONE}.</p>
        `,
      });
    }

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update booking status." };
  }
}

export async function confirmBooking(
  bookingId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CONFIRMED", declineReason: null },
      include: { service: true, stylist: true },
    });

    revalidatePath("/admin/dashboard/bookings");
    revalidatePath("/admin/dashboard");

    const dateLabel = formatAppointmentDate(booking.appointmentDate);

    await Promise.all([
      sendCustomerEmail({
        to: booking.clientEmail,
        subject: `Your booking is confirmed — ${SALON_NAME}`,
        html: `
          <h2>Your Appointment is Confirmed</h2>
          <p>Hi ${booking.clientName},</p>
          <p>Your booking has been confirmed:</p>
          <ul>
            <li><strong>Service:</strong> ${booking.service.name}</li>
            <li><strong>Stylist:</strong> ${booking.stylist.name}</li>
            <li><strong>Date:</strong> ${dateLabel}</li>
            <li><strong>Time:</strong> ${booking.startTime} &ndash; ${booking.endTime}</li>
            <li><strong>Price:</strong> ${formatPrice(booking.service.price)}</li>
          </ul>
          <p>We look forward to seeing you at ${SALON_NAME}, ${SALON_ADDRESS}.</p>
          <p>Questions? Call or WhatsApp us at ${SALON_PHONE}.</p>
        `,
      }),
      sendCustomerSms({
        to: booking.clientPhone,
        message: `Ignesta: Your ${booking.service.name} booking with ${booking.stylist.name} on ${dateLabel} at ${booking.startTime} is CONFIRMED. See you then!`,
      }),
    ]);

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not confirm booking." };
  }
}

export async function declineBooking(
  bookingId: string,
  reason: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    return { ok: false, error: "Please provide a reason for declining." };
  }

  try {
    const booking = await prisma.booking.update({
      where: { id: bookingId },
      data: { status: "CANCELLED", declineReason: trimmedReason },
      include: { service: true, stylist: true },
    });

    revalidatePath("/admin/dashboard/bookings");
    revalidatePath("/admin/dashboard");

    const dateLabel = formatAppointmentDate(booking.appointmentDate);

    await Promise.all([
      sendCustomerEmail({
        to: booking.clientEmail,
        subject: `Update on your booking — ${SALON_NAME}`,
        html: `
          <h2>Your Booking Could Not Be Confirmed</h2>
          <p>Hi ${booking.clientName},</p>
          <p>We're sorry, but we're unable to confirm your booking for:</p>
          <ul>
            <li><strong>Service:</strong> ${booking.service.name}</li>
            <li><strong>Stylist:</strong> ${booking.stylist.name}</li>
            <li><strong>Date:</strong> ${dateLabel}</li>
            <li><strong>Time:</strong> ${booking.startTime} &ndash; ${booking.endTime}</li>
          </ul>
          <p><strong>Reason:</strong> ${trimmedReason}</p>
          <p>Please feel free to book a different time, or reach out to us at ${SALON_PHONE} if you have questions.</p>
        `,
      }),
      sendCustomerSms({
        to: booking.clientPhone,
        message: `Ignesta: Your ${booking.service.name} booking on ${dateLabel} at ${booking.startTime} could not be confirmed. Reason: ${trimmedReason}. Call ${SALON_PHONE} for help.`,
      }),
    ]);

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not decline booking." };
  }
}
