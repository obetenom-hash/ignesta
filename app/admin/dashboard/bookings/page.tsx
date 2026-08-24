import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BookingsTable } from "@/app/admin/dashboard/bookings/BookingsTable";

export const metadata: Metadata = { title: "Bookings — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminBookingsPage() {
  const [bookings, stylists] = await Promise.all([
    prisma.booking.findMany({
      include: { service: true, stylist: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.stylist.findMany({ orderBy: { name: "asc" } }),
  ]);

  const rows = bookings.map((b) => ({
    id: b.id,
    clientName: b.clientName,
    clientEmail: b.clientEmail,
    clientPhone: b.clientPhone,
    serviceName: b.service.name,
    price: b.service.price,
    stylistId: b.stylistId,
    stylistName: b.stylist.name,
    appointmentDate: b.appointmentDate.toISOString(),
    startTime: b.startTime,
    endTime: b.endTime,
    status: b.status,
    declineReason: b.declineReason,
    notes: b.notes,
    createdAt: b.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">
        Service Bookings
      </h1>
      <BookingsTable
        bookings={rows}
        stylists={stylists.map((s) => ({ id: s.id, name: s.name }))}
      />
    </div>
  );
}
